import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Heart, Share2, ShoppingBag, Zap, Check, AlertTriangle, PackageX, Truck, Factory, Thermometer, CalendarClock, Users, ListOrdered } from 'lucide-react'
import { Seo, Breadcrumbs, Button, IconButton, Badge, Stars, QuantityStepper, Accordion, HealthDisclaimer, PageLoader, ErrorState, EmptyState, PlaceholderChip } from '@/components/ui'
import { Gallery } from '@/components/product/Gallery'
import { ReviewsBlock } from '@/components/product/Reviews'
import { ProductGrid } from '@/components/product/ProductCard'
import { useAsync } from '@/hooks/useAsync'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { catalogService } from '@/services'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { useToast } from '@/context/ToastContext'
import { linePricing, basePrice, mrpPrice, unitPriceFor } from '@/utils/pricing'
import { formatMoney, cx } from '@/utils/format'
import { absoluteUrl, asset, env } from '@/config/env'
import { BRAND } from '@/config/brand'
import NotFound from './NotFound'

function StockStatus({ stock }) {
  if (stock <= 0) return <Badge tone="red"><PackageX className="size-3.5" /> Out of stock</Badge>
  if (stock <= 5) return <Badge tone="amber"><AlertTriangle className="size-3.5" /> Only {stock} left</Badge>
  return <Badge tone="leaf"><Check className="size-3.5" /> In stock</Badge>
}

function InfoBlock({ icon: Icon, title, children }) {
  return (
    <section className="neo rounded-3xl p-6">
      <h3 className="flex items-center gap-2 text-xl"><Icon className="size-5 text-berry-600" aria-hidden />{title}</h3>
      <div className="mt-3 text-sm text-ink-soft">{children}</div>
    </section>
  )
}

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const cart = useCart()
  const wishlist = useWishlist()
  const toast = useToast()
  const isMobile = useMediaQuery('(max-width: 1023px)')

  const { data: product, loading, error, reload } = useAsync(() => catalogService.getProduct(slug), [slug])
  const extras = useAsync(async () => {
    if (!product) return null
    const [reviews, related] = await Promise.all([catalogService.listReviews(product.id), catalogService.relatedProducts(product.id)])
    return { reviews, related }
  }, [product?.id])

  const [variantId, setVariantId] = useState(null)
  const [qty, setQty] = useState(1)
  useEffect(() => {
    if (product) {
      setVariantId((product.variants.find((v) => Number(v.stock) > 0) || product.variants[0]).id)
      setQty(1)
    }
  }, [product])

  // Reserve room for the sticky mobile bar so the chat button sits above it.
  useEffect(() => {
    if (!isMobile || !product) return
    document.documentElement.style.setProperty('--sticky-bar-h', '76px')
    return () => document.documentElement.style.setProperty('--sticky-bar-h', '0px')
  }, [isMobile, product])

  const variant = product?.variants.find((v) => v.id === variantId) || product?.variants[0]
  const pricing = useMemo(() => (product && variant ? linePricing(product, variant, qty) : null), [product, variant, qty])

  if (loading) return <PageLoader label="Loading product" />
  if (error?.status === 404) return <NotFound />
  if (error) return <div className="container-x py-16"><ErrorState error={error} onRetry={reload} /></div>

  const stock = Number(variant?.stock) || 0
  const inStock = stock > 0
  const saved = wishlist.has(product.id)
  const mrp = mrpPrice(product, variant)
  const tiers = [...product.tiers].sort((a, b) => a.minQty - b.minQty)

  const addToCart = () => {
    if (qty > stock) return toast(`Only ${stock} available`, { type: 'error' })
    cart.add(product, variant, qty)
    toast(`${qty} × ${product.name} added to your cart`)
  }
  const buyNow = () => {
    if (qty > stock) return toast(`Only ${stock} available`, { type: 'error' })
    cart.add(product, variant, qty)
    navigate('/checkout')
  }
  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: product.name, text: product.short, url })
      else {
        await navigator.clipboard.writeText(url)
        toast('Link copied to clipboard', { type: 'info' })
      }
    } catch {
      /* user cancelled */
    }
  }

  // Structured data. Ratings are only emitted for real (non-placeholder) reviews.
  const r = product.rating
  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.short,
    sku: variant?.sku,
    brand: { '@type': 'Brand', name: BRAND.name },
    image: product.images.filter((i) => i.src).map((i) => i.src).concat(env.siteUrl + asset('brand/og-image.jpg')).slice(0, 1),
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(`/product/${product.slug}`),
      priceCurrency: BRAND.currency,
      price: basePrice(product, variant),
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    ...(r.count && !r.placeholder ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: r.average, reviewCount: r.count } } : {}),
  }
  const faqLd = product.faqs?.length
    ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: product.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
    : null
  const crumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: absoluteUrl('/shop') },
      { '@type': 'ListItem', position: 3, name: product.name, item: absoluteUrl(`/product/${product.slug}`) },
    ],
  }

  return (
    <>
      <Seo title={product.name} description={product.short} type="product" jsonLd={[productLd, crumbLd, faqLd].filter(Boolean)} />
      <div className="container-x pt-6">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: product.name }]} />
      </div>

      <section className="container-x grid gap-8 py-8 lg:grid-cols-2 lg:gap-14">
        <Gallery images={product.images} name={product.name} />

        <div>
          <div className="flex flex-wrap gap-2">
            {product.bestseller && <Badge tone="berry">Bestseller</Badge>}
            {product.isNew && <Badge tone="leaf">New</Badge>}
            {product.isSample && <PlaceholderChip>Sample product — details to be provided</PlaceholderChip>}
          </div>
          <h1 className="mt-3 text-3xl leading-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-3 text-ink-soft">{product.short}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {r.count > 0 && (
              <a href="#reviews" className="flex items-center gap-2 text-sm text-ink-soft hover:text-berry-700">
                <Stars value={r.average} /> <span>{r.average.toFixed(1)} · {r.count} reviews</span>
              </a>
            )}
            <StockStatus stock={stock} />
          </div>

          {/* Price */}
          <div className="neo mt-6 rounded-3xl p-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-3xl font-extrabold text-plum-900">{formatMoney(pricing.unit)}</span>
              <span className="text-sm text-ink-soft">per unit</span>
              {mrp > pricing.unit && <span className="text-sm text-ink-soft line-through"><span className="sr-only">MRP </span>{formatMoney(mrp)}</span>}
              {mrp > pricing.unit && <span className="text-sm font-bold text-leaf-700">{Math.round(((mrp - pricing.unit) / mrp) * 100)}% off MRP</span>}
            </div>
            <p className="mt-1 text-xs text-ink-soft">Inclusive of all taxes [tax display to be confirmed]</p>

            {/* Volume tiers */}
            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-semibold text-plum-800">Buy more, save more</legend>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {tiers.map((t) => {
                  const unit = unitPriceFor(product, variant, t.minQty)
                  const save = (basePrice(product, variant) - unit) * t.minQty
                  const active = pricing.tier.minQty === t.minQty
                  return (
                    <button key={t.minQty} type="button" onClick={() => setQty(Math.max(t.minQty, active ? qty : t.minQty))} aria-pressed={active}
                      className={cx('relative rounded-2xl p-3 text-center transition', active ? 'neo-in ring-2 ring-berry-400' : 'neo-sm hover:ring-1 hover:ring-plum-200')}>
                      {t.discountPct > 0 && <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-leaf-600 px-2 py-0.5 text-[10px] font-bold text-white">Save {t.discountPct}%</span>}
                      <span className="block text-xs font-bold text-plum-700">{t.label || `Buy ${t.minQty}+`}</span>
                      <span className="mt-1 block font-extrabold text-plum-900">{formatMoney(unit)}</span>
                      <span className="block text-[11px] text-ink-soft">per unit</span>
                      {save > 0 && <span className="mt-0.5 block text-[11px] font-semibold text-leaf-700">Save {formatMoney(save)}</span>}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            {/* Variants */}
            {product.variants.length > 1 && (
              <fieldset className="mt-5">
                <legend className="mb-2 text-sm font-semibold text-plum-800">Pack size</legend>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <label key={v.id} className={cx('cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-berry-500', v.id === variantId ? 'neo-in text-berry-700 ring-2 ring-berry-400' : 'neo-sm text-plum-800', Number(v.stock) <= 0 && 'opacity-60')}>
                      <input type="radio" name="variant" value={v.id} checked={v.id === variantId} onChange={() => setVariantId(v.id)} className="sr-only" />
                      {v.label}{Number(v.stock) <= 0 && ' (sold out)'}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <QuantityStepper value={qty} onChange={setQty} max={Math.max(1, Math.min(99, stock))} />
              <div className="text-sm">
                <p className="font-bold text-plum-900">Total {formatMoney(pricing.total)}</p>
                {pricing.tierSavings > 0 && <p className="font-semibold text-leaf-700">You save {formatMoney(pricing.tierSavings)}</p>}
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Button onClick={addToCart} disabled={!inStock} size="lg"><ShoppingBag className="size-5" /> {inStock ? 'Add to cart' : 'Out of stock'}</Button>
              <Button onClick={buyNow} disabled={!inStock} variant="accent" size="lg"><Zap className="size-5" /> Buy now</Button>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <IconButton label={saved ? 'Remove from wishlist' : 'Add to wishlist'} active={saved} onClick={() => { const a = wishlist.toggle(product.id); toast(a ? 'Saved to your wishlist' : 'Removed from your wishlist', { type: 'info' }) }}>
                <Heart className="size-5" fill={saved ? 'currentColor' : 'none'} />
              </IconButton>
              <IconButton label="Share this product" onClick={share}><Share2 className="size-5" /></IconButton>
              <p className="flex items-center gap-2 text-xs text-ink-soft"><Truck className="size-4 text-leaf-600" aria-hidden /> Shipping calculated in cart</p>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-2xl">About this product</h2>
            <p className="mt-2 text-ink-soft">{product.description}</p>
            <ul className="mt-4 space-y-2">
              {product.benefits.map((b) => (
                <li key={b} className="flex gap-2 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-leaf-600" aria-hidden />{b}</li>
              ))}
            </ul>
          </div>
          <HealthDisclaimer className="mt-6" />
        </div>
      </section>

      {/* Details */}
      <section className="container-x space-y-6 py-8" aria-label="Product details">
        <section className="neo overflow-hidden rounded-3xl" aria-labelledby="ingr-h">
          <h2 id="ingr-h" className="px-6 pt-6 text-2xl">Ingredients</h2>
          <p className="px-6 pt-1 text-sm text-ink-soft">Amounts per serving. {product.isSample && <PlaceholderChip>Amounts to be confirmed</PlaceholderChip>}</p>
          <div className="overflow-x-auto p-4 sm:p-6">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="text-plum-800"><th scope="col" className="p-3 font-bold">Ingredient</th><th scope="col" className="p-3 font-bold">Amount</th><th scope="col" className="p-3 font-bold">Purpose</th></tr>
              </thead>
              <tbody>
                {product.ingredients.map((i) => (
                  <tr key={i.name} className="border-t border-line">
                    <th scope="row" className="p-3 font-semibold text-ink">{i.name}</th>
                    <td className="p-3 text-ink-soft">{i.amount}</td>
                    <td className="p-3 text-ink-soft">{i.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div className="grid gap-6 md:grid-cols-2">
          <InfoBlock icon={ListOrdered} title="How to use">
            <ol className="list-decimal space-y-1 pl-5">{product.howToUse.map((s) => <li key={s}>{s}</li>)}</ol>
          </InfoBlock>
          <InfoBlock icon={Users} title="Who it's for">
            <ul className="list-disc space-y-1 pl-5">{product.whoFor.map((s) => <li key={s}>{s}</li>)}</ul>
          </InfoBlock>
          <InfoBlock icon={AlertTriangle} title="Warnings">
            <ul className="list-disc space-y-1 pl-5">{product.warnings.map((s) => <li key={s}>{s}</li>)}</ul>
          </InfoBlock>
          <InfoBlock icon={Thermometer} title="Storage & shelf life">
            <p>{product.storage}</p>
            <p className="mt-2 flex items-center gap-2"><CalendarClock className="size-4 text-plum-500" aria-hidden /> Shelf life: {product.shelfLife}</p>
          </InfoBlock>
        </div>
        <InfoBlock icon={Factory} title="Manufacturer details">
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {[['Manufactured by', product.manufacturer.name], ['Address', product.manufacturer.address], ['Licence', product.manufacturer.license], ['Country of origin', product.manufacturer.countryOfOrigin], ['Marketed by', BRAND.legalName]].map(([k, val]) => (
              <div key={k}><dt className="font-semibold text-plum-800">{k}</dt><dd>{val}</dd></div>
            ))}
          </dl>
        </InfoBlock>
      </section>

      <div className="container-x space-y-16 py-8">
        {extras.data && <ReviewsBlock productId={product.id} data={extras.data.reviews} />}

        {product.faqs?.length > 0 && (
          <section aria-labelledby="pfaq-h">
            <h2 id="pfaq-h" className="mb-6 text-3xl">Product FAQ</h2>
            <Accordion items={product.faqs} />
          </section>
        )}

        <section aria-labelledby="rel-h">
          <h2 id="rel-h" className="mb-6 text-3xl">You may also like</h2>
          {extras.data?.related?.length ? <ProductGrid products={extras.data.related} /> : extras.loading ? <ProductGrid loading count={4} /> : <EmptyState title="No related products yet" />}
        </section>
      </div>

      {/* Sticky add-to-cart on mobile, above the bottom navigation */}
      {isMobile && (
        <div className="fixed inset-x-0 z-[41] px-3 lg:hidden" style={{ bottom: 'calc(var(--bottom-nav-h) + env(safe-area-inset-bottom))' }}>
          <div className="glass mx-auto flex max-w-md items-center gap-3 rounded-[22px] p-2 pl-4" style={{ background: 'rgb(255 255 255 / 0.8)' }}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-ink-soft">{qty} × {variant?.label}</p>
              <p className="font-extrabold text-plum-900">{formatMoney(pricing.total)}</p>
            </div>
            <Button onClick={addToCart} disabled={!inStock} size="md">
              <ShoppingBag className="size-4" /> {inStock ? 'Add to cart' : 'Sold out'}
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
