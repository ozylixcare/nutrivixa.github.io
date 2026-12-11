import { Link } from 'react-router'
import { Heart, ShoppingBag } from 'lucide-react'
import { ImageSlot } from '@/components/ui/ImageSlot'
import { Badge, Price, Stars, Skeleton } from '@/components/ui'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { useToast } from '@/context/ToastContext'
import { cx } from '@/utils/format'

/** Product tile used in grids and carousels. */
export function ProductCard({ product, className }) {
  const cart = useCart()
  const wishlist = useWishlist()
  const toast = useToast()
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
    <article className={cx('group flat relative flex flex-col rounded-3xl p-3 transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-flat)]', className)}>
      <div className="relative">
        <Link to={`/product/${product.slug}`} tabIndex={-1} aria-hidden>
          <ImageSlot image={product.images?.[0]} ratio="square" rounded="rounded-2xl" label={false} />
        </Link>
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
          {product.bestseller && <Badge tone="berry">Bestseller</Badge>}
          {product.isNew && <Badge tone="leaf">New</Badge>}
          {product.isSample && <Badge tone="grey">Sample product</Badge>}
        </div>
        <button
          type="button"
          onClick={onWish}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="neo-sm absolute right-2 top-2 z-10 grid size-9 place-items-center rounded-full text-berry-600 transition hover:scale-105"
        >
          <Heart className="size-4" fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <h3 className="font-sans text-[15px] font-bold leading-snug text-plum-900">
          <Link to={`/product/${product.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-berry-700">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-xs text-ink-soft">{product.short}</p>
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
            className="relative z-10 mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-br from-plum-600 to-plum-800 text-sm font-semibold text-white shadow-[4px_4px_12px_rgb(90_12_60/0.25)] transition hover:from-plum-500 active:scale-[0.98] disabled:from-plum-200 disabled:to-plum-300 disabled:text-plum-800"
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
    <div className="flat rounded-3xl p-3">
      <Skeleton className="aspect-square" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-full" />
      <Skeleton className="mt-4 h-10 w-full rounded-full" />
    </div>
  )
}

export function ProductGrid({ products, loading, count = 8, className }) {
  return (
    <div className={cx('grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4', className)}>
      {loading
        ? Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />)
        : products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  )
}
