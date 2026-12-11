import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ShoppingBag, Trash2, Bookmark, ArrowRight, Tag, Truck, X } from 'lucide-react'
import { Seo, PageHeader, Button, ImageSlot, QuantityStepper, EmptyState, PageLoader, FormAlert, Badge } from '@/components/ui'
import { useCart } from '@/context/CartContext'
import { useToast } from '@/context/ToastContext'
import { formatMoney } from '@/utils/format'

/** Order summary card shared by cart and checkout. */
export function OrderSummary({ summary, coupon, children, title = 'Order summary', shippingLabel = 'Shipping (standard)' }) {
  const Row = ({ label, value, tone }) => (
    <div className="flex justify-between gap-4 text-sm">
      <dt className="text-ink-soft">{label}</dt>
      <dd className={tone === 'save' ? 'font-semibold text-leaf-700' : 'font-semibold text-ink'}>{value}</dd>
    </div>
  )
  return (
    <section className="flat rounded-3xl p-6" aria-labelledby="sum-h">
      <h2 id="sum-h" className="text-2xl">{title}</h2>
      <dl className="mt-5 space-y-3">
        <Row label="Items (before savings)" value={formatMoney(summary.mrpTotal ?? summary.subtotal + (summary.tierSavings || 0))} />
        {summary.tierSavings > 0 && <Row label="Volume savings" value={`− ${formatMoney(summary.tierSavings)}`} tone="save" />}
        <Row label="Subtotal" value={formatMoney(summary.subtotal)} />
        {summary.discount > 0 && <Row label={`Coupon${coupon ? ` (${coupon.code})` : ''}`} value={`− ${formatMoney(summary.discount)}`} tone="save" />}
        <Row label={shippingLabel} value={summary.shipping ? formatMoney(summary.shipping) : 'Free'} />
        <div className="flex justify-between border-t border-line pt-3">
          <dt className="font-bold text-plum-900">Total</dt>
          <dd className="text-xl font-extrabold text-plum-900">{formatMoney(summary.total)}</dd>
        </div>
      </dl>
      {(summary.tierSavings || 0) + (summary.discount || 0) > 0 && (
        <p className="mt-3 rounded-xl bg-leaf-50 px-3 py-2 text-center text-sm font-semibold text-leaf-800">You're saving {formatMoney((summary.tierSavings || 0) + (summary.discount || 0))} on this order</p>
      )}
      {children}
    </section>
  )
}

function CouponField() {
  const cart = useCart()
  const [code, setCode] = useState('')
  const [state, setState] = useState({ loading: false, error: '' })
  const apply = async (e) => {
    e.preventDefault()
    if (!code.trim()) return setState({ loading: false, error: 'Enter a coupon code' })
    setState({ loading: true, error: '' })
    try {
      await cart.applyCoupon(code.trim())
      setCode('')
      setState({ loading: false, error: '' })
    } catch (err) {
      setState({ loading: false, error: err.message })
    }
  }
  if (cart.coupon)
    return (
      <div className="mt-5 flex items-center justify-between rounded-2xl bg-leaf-50 px-4 py-3 text-sm ring-1 ring-leaf-200">
        <span className="flex items-center gap-2 font-semibold text-leaf-800"><Tag className="size-4" /> {cart.coupon.code} applied</span>
        <button type="button" onClick={cart.removeCoupon} className="rounded-full p-1 text-leaf-800 hover:bg-leaf-100" aria-label="Remove coupon"><X className="size-4" /></button>
      </div>
    )
  return (
    <form onSubmit={apply} noValidate className="mt-5">
      <label htmlFor="coupon" className="mb-1.5 block text-sm font-semibold text-plum-800">Coupon code</label>
      <div className="flex gap-2">
        <input id="coupon" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="e.g. WELCOME10" aria-invalid={!!state.error} aria-describedby={state.error ? 'coupon-err' : 'coupon-hint'} className="neo-in h-11 min-w-0 flex-1 rounded-full px-4 text-sm uppercase outline-none focus:ring-2 focus:ring-berry-400" />
        <Button type="submit" variant="secondary" loading={state.loading}>Apply</Button>
      </div>
      {state.error ? <p id="coupon-err" role="alert" className="mt-1.5 text-sm font-medium text-red-700">{state.error}</p> : <p id="coupon-hint" className="mt-1.5 text-xs text-ink-soft">Sample codes for testing: WELCOME10, NV100</p>}
    </form>
  )
}

function CartLine({ line, saved }) {
  const cart = useCart()
  const toast = useToast()
  const { product, variant, pricing } = line
  const stock = Number(variant.stock) || 0
  return (
    <li className="neo-sm flex gap-4 rounded-3xl p-3 sm:p-4">
      <Link to={`/product/${product.slug}`} className="w-24 shrink-0 sm:w-28" tabIndex={-1} aria-hidden>
        <ImageSlot image={product.images?.[0]} ratio="square" rounded="rounded-2xl" label={false} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-sans text-[15px] font-bold leading-snug text-plum-900"><Link to={`/product/${product.slug}`} className="hover:text-berry-700">{product.name}</Link></h3>
            <p className="text-xs text-ink-soft">{variant.label}</p>
          </div>
          <p className="shrink-0 text-right font-extrabold text-plum-900">{formatMoney(pricing.total)}</p>
        </div>
        <p className="mt-1 text-xs text-ink-soft">
          {formatMoney(pricing.unit)} per unit
          {pricing.tierSavings > 0 && <Badge tone="leaf" className="ml-2">{pricing.tier.label || `Buy ${pricing.tier.minQty}+`}: saving {formatMoney(pricing.tierSavings)}</Badge>}
        </p>
        {!saved && (() => {
          const next = [...product.tiers].sort((a, b) => a.minQty - b.minQty).find((t) => t.minQty > line.qty && t.discountPct > pricing.tier.discountPct)
          return next ? <p className="mt-1 text-xs font-semibold text-berry-700">Add {next.minQty - line.qty} more to save {next.discountPct}%</p> : null
        })()}
        {line.outOfStock && !saved && <p className="mt-1 text-xs font-semibold text-red-700">Only {stock} in stock. Please reduce the quantity.</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {!saved && <QuantityStepper size="sm" value={line.qty} max={Math.max(1, Math.min(99, stock))} onChange={(q) => cart.setQty(product.id, variant.id, q)} label={`Quantity of ${product.name}`} />}
          {saved ? (
            <Button size="sm" variant="secondary" onClick={() => cart.setSaved(product.id, variant.id, false)}><ShoppingBag className="size-4" /> Move to cart</Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => { cart.setSaved(product.id, variant.id, true); toast('Saved for later', { type: 'info' }) }}><Bookmark className="size-4" /> Save for later</Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => { cart.remove(product.id, variant.id); toast('Removed from cart', { type: 'info' }) }} aria-label={`Remove ${product.name}`}><Trash2 className="size-4" /> Remove</Button>
        </div>
      </div>
    </li>
  )
}

export default function Cart() {
  const cart = useCart()
  const navigate = useNavigate()
  const std = cart.deliveryMethods[0]
  const blocked = cart.lines.some((l) => l.outOfStock)

  if (cart.loading) return <PageLoader label="Loading your cart" />

  return (
    <>
      <Seo title="Your cart" noindex />
      <PageHeader title="Your cart" intro={cart.count ? `${cart.count} item${cart.count === 1 ? '' : 's'} in your cart` : undefined} />
      <div className="container-x">
        {cart.lines.length === 0 ? (
          <EmptyState icon={ShoppingBag} title="Your cart is empty" action={<><Button to="/shop">Start shopping</Button><Button to="/wishlist" variant="secondary">View wishlist</Button></>}>
            Products you add will appear here.
          </EmptyState>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <div>
              {std?.freeAbove != null && (
                <div className="neo-in mb-5 rounded-2xl p-4 text-sm">
                  <p className="flex items-center gap-2 font-semibold text-plum-800">
                    <Truck className="size-4 text-leaf-600" aria-hidden />
                    {cart.summary.freeShippingGap > 0 ? <>Add {formatMoney(cart.summary.freeShippingGap)} more for free standard shipping</> : <>You've unlocked free standard shipping</>}
                  </p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuemin={0} aria-valuemax={std.freeAbove} aria-valuenow={Math.min(std.freeAbove, cart.summary.subtotal - cart.summary.discount)} aria-label="Progress to free shipping">
                    <div className="h-full rounded-full bg-gradient-to-r from-leaf-400 to-leaf-600 transition-all" style={{ width: `${Math.min(100, ((cart.summary.subtotal - cart.summary.discount) / std.freeAbove) * 100)}%` }} />
                  </div>
                </div>
              )}
              <ul className="space-y-4" aria-label="Cart items">
                {cart.lines.map((l) => <CartLine key={l.productId + l.variantId} line={l} />)}
              </ul>
            </div>
            <div className="space-y-4 lg:sticky lg:top-[calc(var(--header-h)+16px)] lg:self-start">
              <OrderSummary summary={cart.summary} coupon={cart.coupon}>
                <CouponField />
                <div className="mt-5 rounded-2xl bg-surface-sunken/60 p-3 text-xs text-ink-soft">
                  <p className="font-semibold text-plum-800">Shipping estimate</p>
                  {cart.deliveryMethods.map((d) => (
                    <p key={d.id} className="mt-1">{d.name}: {d.freeAbove != null && cart.summary.subtotal - cart.summary.discount >= d.freeAbove ? 'Free' : formatMoney(d.fee)} · {d.eta}</p>
                  ))}
                </div>
                {blocked && <div className="mt-4"><FormAlert>Some items exceed available stock.</FormAlert></div>}
                <Button size="lg" className="mt-5 w-full" disabled={blocked} onClick={() => navigate('/checkout')}>Checkout <ArrowRight className="size-5" /></Button>
                <Button to="/shop" variant="ghost" className="mt-2 w-full">Continue shopping</Button>
              </OrderSummary>
            </div>
          </div>
        )}

        {cart.saved.length > 0 && (
          <section className="mt-12" aria-labelledby="saved-h">
            <h2 id="saved-h" className="mb-4 text-2xl">Saved for later ({cart.saved.length})</h2>
            <ul className="grid gap-4 lg:grid-cols-2">
              {cart.saved.map((l) => <CartLine key={l.productId + l.variantId} line={l} saved />)}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
