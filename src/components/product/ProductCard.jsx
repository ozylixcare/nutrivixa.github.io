import { Link } from 'react-router'
import { Heart, ShoppingBag } from 'lucide-react'
import { ImageSlot } from '@/components/ui/ImageSlot'
import { Badge, Price, Stars, Skeleton } from '@/components/ui'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { useToast } from '@/context/ToastContext'
import { useTilt } from '@/hooks/useMotion'
import { cx } from '@/utils/format'

/** Product tile used in grids and carousels. */
export function ProductCard({ product, className }) {
  const cart = useCart()
  const wishlist = useWishlist()
  const toast = useToast()
  const tilt = useTilt(6)
  const variant = product.variants.find((v) => Number(v.stock) > 0) || product.variants[0]
  const inStock = product.totalStock > 0
  const saved = wishlist.has(product.id)
  const bestTier = [...(product.tiers || [])].sort((a, b) => b.discountPct - a.discountPct)[0]

  const onAdd = () => {
    cart.add(product, variant, 1)
    toast(`${product.name} added to your cart`, { action: <Link to="/cart" className="font-bold text-berry-700 underline">View</Link> })
  }
  const onWish = () => {
    const added = wishlist.toggle(product.id)
    toast(added ? 'Saved to your wishlist' : 'Removed from your wishlist', { type: 'info' })
  }

  return (
    <article className={cx('scroll-rise group relative flex flex-col', className)}>
      <div ref={tilt} className="tilt relative">
        <Link to={`/product/${product.slug}`} tabIndex={-1} aria-hidden className="block overflow-hidden rounded-[1.5rem] bg-mist shadow-[0_1px_2px_rgb(63_10_43/0.04)] transition-shadow duration-500 group-hover:shadow-[0_30px_50px_-28px_rgb(63_10_43/0.45)]">
          <div className="transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.04]">
            <ImageSlot image={product.images?.[0]} ratio="portrait" rounded="rounded-none" label={false} />
          </div>
        </Link>
        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
          {product.bestseller && <Badge tone="berry">Bestseller</Badge>}
          {product.isNew && <Badge tone="leaf">New</Badge>}
          {product.isSample && <Badge tone="grey">Sample product</Badge>}
        </div>
        <button
          type="button"
          onClick={onWish}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-2.5 top-2.5 z-10 grid size-10 place-items-center rounded-full bg-white/85 text-berry-600 shadow-sm backdrop-blur transition hover:scale-105"
        >
          <Heart className="size-4" fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <h3 className="font-display text-lg leading-snug text-aubergine sm:text-xl">
          <Link to={`/product/${product.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-berry-700">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">{product.short}</p>
        {product.rating?.count > 0 && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
            <Stars value={product.rating.average} />
            <span>({product.rating.count})</span>
          </div>
        )}
        <div className="mt-auto pt-3">
          <Price value={product.price} mrp={product.mrp} />
          {bestTier?.discountPct > 0 && <p className="mt-0.5 text-xs font-semibold text-leaf-700">Save up to {bestTier.discountPct}% on {bestTier.minQty}+</p>}
          <button
            type="button"
            onClick={onAdd}
            disabled={!inStock}
            className="relative z-10 mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-aubergine text-sm font-semibold text-white transition hover:bg-plum-700 active:scale-[0.98] disabled:bg-mist disabled:text-ink-soft"
          >
            <ShoppingBag className="size-4" aria-hidden />
            {inStock ? 'Add to cart' : 'Out of stock'}
          </button>
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[4/5] rounded-[1.5rem]" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-full" />
      <Skeleton className="mt-4 h-10 w-full rounded-full" />
    </div>
  )
}

export function ProductGrid({ products, loading, count = 8, className, shelf }) {
  // `shelf`: horizontal snap row on phones, grid from tablet up
  const layout = shelf
    ? 'no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 [&>*]:w-[46%] [&>*]:shrink-0 [&>*]:snap-start sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 sm:overflow-visible sm:px-0 sm:[&>*]:w-auto lg:grid-cols-4'
    : 'grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4'
  return (
    <div className={cx(layout, className)}>
      {loading
        ? Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />)
        : products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  )
}
