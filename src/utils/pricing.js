/**
 * Pricing rules shared by product page, cart, checkout and the mock API.
 * Volume tiers: the highest tier whose minQty <= quantity applies to every
 * unit of that product line.
 */

export const round2 = (n) => Math.round(n * 100) / 100

/** Base unit price for a product + optional variant (before tier discount). */
export function basePrice(product, variant) {
  return round2((product?.price || 0) + (variant?.priceDelta || 0))
}

/** MRP for a product + variant, scaled with the variant's price delta. */
export function mrpPrice(product, variant) {
  if (!product?.mrp) return null
  const ratio = product.mrp / (product.price || product.mrp)
  return round2(basePrice(product, variant) * ratio)
}

/** The tier that applies to a quantity (tiers sorted by minQty). */
export function tierFor(product, qty) {
  const tiers = [...(product?.tiers || [])].sort((a, b) => a.minQty - b.minQty)
  let match = tiers[0] || { minQty: 1, discountPct: 0 }
  for (const t of tiers) if (qty >= t.minQty) match = t
  return match
}

/** Unit price after the tier discount for that quantity. */
export function unitPriceFor(product, variant, qty) {
  const t = tierFor(product, qty)
  return round2(basePrice(product, variant) * (1 - (t.discountPct || 0) / 100))
}

/** Full breakdown for a cart line. */
export function linePricing(product, variant, qty) {
  const base = basePrice(product, variant)
  const unit = unitPriceFor(product, variant, qty)
  const tier = tierFor(product, qty)
  return {
    base,
    unit,
    qty,
    tier,
    subtotalBeforeTier: round2(base * qty),
    total: round2(unit * qty),
    tierSavings: round2((base - unit) * qty),
  }
}

/** Shipping fee for a delivery method and subtotal. */
export function shippingFor(method, subtotal) {
  if (!method) return 0
  if (method.freeAbove != null && subtotal >= method.freeAbove) return 0
  return method.fee
}

/** Discount from a validated coupon. */
export function couponDiscount(coupon, subtotal) {
  if (!coupon) return 0
  if (subtotal < (coupon.minSubtotal || 0)) return 0
  const d = coupon.type === 'percent' ? (subtotal * coupon.value) / 100 : coupon.value
  return round2(Math.min(d, subtotal))
}
