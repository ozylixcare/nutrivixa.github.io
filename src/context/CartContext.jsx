import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { catalogService, orderService } from '@/services'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { linePricing, couponDiscount, shippingFor, round2 } from '@/utils/pricing'

const CartContext = createContext(null)

/**
 * Cart lives in localStorage as { productId, variantId, qty, saved }.
 * Product details are fetched through the service layer so prices are
 * always current; the server re-prices everything at checkout.
 */
export function CartProvider({ children }) {
  const [lines, setLines] = useLocalStorage('nv_cart', [])
  const [couponCode, setCouponCode] = useLocalStorage('nv_coupon', '')
  const [coupon, setCoupon] = useState(null)
  const [products, setProducts] = useState({})
  const [deliveryMethods, setDeliveryMethods] = useState([])
  const [loading, setLoading] = useState(true)

  const ids = useMemo(() => [...new Set(lines.map((l) => l.productId))].sort().join(','), [lines])

  useEffect(() => {
    let alive = true
    if (!ids) {
      setLoading(false)
      return
    }
    setLoading(true)
    catalogService
      .listProducts({ ids })
      .then(({ items }) => alive && setProducts(Object.fromEntries(items.map((p) => [p.id, p]))))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [ids])

  useEffect(() => {
    orderService.checkoutOptions().then((o) => setDeliveryMethods(o.deliveryMethods)).catch(() => {})
  }, [])

  const keyOf = (productId, variantId) => `${productId}::${variantId}`

  const add = useCallback(
    (product, variant, qty = 1) => {
      setProducts((p) => ({ ...p, [product.id]: product }))
      setLines((ls) => {
        const k = keyOf(product.id, variant.id)
        const found = ls.find((l) => keyOf(l.productId, l.variantId) === k && !l.saved)
        if (found) return ls.map((l) => (l === found ? { ...l, qty: Math.min(l.qty + qty, 99) } : l))
        return [...ls.filter((l) => keyOf(l.productId, l.variantId) !== k), { productId: product.id, variantId: variant.id, qty, saved: false }]
      })
    },
    [setLines],
  )
  const setQty = useCallback(
    (productId, variantId, qty) =>
      setLines((ls) => ls.map((l) => (l.productId === productId && l.variantId === variantId ? { ...l, qty: Math.max(1, Math.min(99, qty)) } : l))),
    [setLines],
  )
  const remove = useCallback(
    (productId, variantId) => setLines((ls) => ls.filter((l) => !(l.productId === productId && l.variantId === variantId))),
    [setLines],
  )
  const setSaved = useCallback(
    (productId, variantId, saved) =>
      setLines((ls) => ls.map((l) => (l.productId === productId && l.variantId === variantId ? { ...l, saved } : l))),
    [setLines],
  )
  const clear = useCallback(() => {
    setLines((ls) => ls.filter((l) => l.saved))
    setCouponCode('')
    setCoupon(null)
  }, [setLines, setCouponCode])

  // Enrich lines with product data and pricing.
  const detailed = useMemo(
    () =>
      lines
        .map((l) => {
          const product = products[l.productId]
          if (!product) return null
          const variant = product.variants.find((v) => v.id === l.variantId) || product.variants[0]
          return { ...l, product, variant, pricing: linePricing(product, variant, l.qty), outOfStock: (Number(variant.stock) || 0) < l.qty }
        })
        .filter(Boolean),
    [lines, products],
  )
  const active = detailed.filter((l) => !l.saved)
  const saved = detailed.filter((l) => l.saved)

  const subtotal = round2(active.reduce((s, l) => s + l.pricing.total, 0))
  const mrpTotal = round2(active.reduce((s, l) => s + l.pricing.subtotalBeforeTier, 0))
  const tierSavings = round2(active.reduce((s, l) => s + l.pricing.tierSavings, 0))
  const discount = couponDiscount(coupon, subtotal)
  const standard = deliveryMethods[0]
  const shipping = active.length ? shippingFor(standard, subtotal - discount) : 0
  const freeShippingGap = standard?.freeAbove != null ? Math.max(0, standard.freeAbove - (subtotal - discount)) : 0

  // Re-validate a stored coupon whenever the subtotal changes.
  useEffect(() => {
    if (!couponCode || !subtotal) {
      setCoupon(null)
      return
    }
    orderService
      .validateCoupon(couponCode, subtotal)
      .then(setCoupon)
      .catch(() => setCoupon(null))
  }, [couponCode, subtotal])

  const applyCoupon = async (code) => {
    const c = await orderService.validateCoupon(code, subtotal)
    setCouponCode(c.code)
    setCoupon(c)
    return c
  }
  const removeCoupon = () => {
    setCouponCode('')
    setCoupon(null)
  }

  const value = {
    loading: loading && lines.length > 0,
    lines: active,
    saved,
    count: active.reduce((s, l) => s + l.qty, 0),
    add,
    setQty,
    remove,
    setSaved,
    clear,
    coupon,
    couponCode,
    applyCoupon,
    removeCoupon,
    deliveryMethods,
    summary: { mrpTotal, subtotal, tierSavings, discount, shipping, total: round2(subtotal - discount + shipping), freeShippingGap },
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
