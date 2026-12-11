import { Link } from 'react-router'
import { Heart, ShoppingBag, Trash2 } from 'lucide-react'
import { Seo, PageHeader, Button, EmptyState, ErrorState, ImageSlot, Price, Skeleton } from '@/components/ui'
import { useWishlist } from '@/context/WishlistContext'
import { useCart } from '@/context/CartContext'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { catalogService } from '@/services'

/** Wishlist list. Also rendered inside My Account (embedded). */
export function WishlistList() {
  const wishlist = useWishlist()
  const cart = useCart()
  const toast = useToast()
  const key = wishlist.ids.join(',')
  const { data, loading, error, reload } = useAsync(() => (key ? catalogService.listProducts({ ids: key }) : { items: [] }), [key])

  if (!wishlist.ids.length)
    return (
      <EmptyState icon={Heart} title="Your wishlist is empty" action={<Button to="/shop">Browse products</Button>}>
        Tap the heart on any product to save it here.
      </EmptyState>
    )
  if (error) return <ErrorState error={error} onRetry={reload} />
  if (loading) return <div className="grid gap-4 sm:grid-cols-2">{wishlist.ids.map((id) => <Skeleton key={id} className="h-36" />)}</div>

  const moveToCart = (p) => {
    const v = p.variants.find((x) => Number(x.stock) > 0)
    if (!v) return toast('This product is out of stock', { type: 'error' })
    cart.add(p, v, 1)
    wishlist.remove(p.id)
    toast(`${p.name} moved to your cart`)
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {data.items.map((p) => (
        <li key={p.id} className="neo-sm flex gap-4 rounded-3xl p-4">
          <Link to={`/product/${p.slug}`} className="w-24 shrink-0" tabIndex={-1} aria-hidden><ImageSlot image={p.images?.[0]} ratio="square" rounded="rounded-2xl" label={false} /></Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <h3 className="font-sans text-[15px] font-bold text-plum-900"><Link to={`/product/${p.slug}`} className="hover:text-berry-700">{p.name}</Link></h3>
            <Price value={p.price} mrp={p.mrp} className="mt-1" />
            {p.totalStock <= 0 && <p className="text-xs font-semibold text-red-700">Out of stock</p>}
            <div className="mt-auto flex flex-wrap gap-2 pt-3">
              <Button size="sm" onClick={() => moveToCart(p)} disabled={p.totalStock <= 0}><ShoppingBag className="size-4" /> Move to cart</Button>
              <Button size="sm" variant="ghost" onClick={() => wishlist.remove(p.id)} aria-label={`Remove ${p.name} from wishlist`}><Trash2 className="size-4" /> Remove</Button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function Wishlist() {
  return (
    <>
      <Seo title="Wishlist" noindex />
      <PageHeader title="Your wishlist" intro="Products you've saved for later." />
      <div className="container-x"><WishlistList /></div>
    </>
  )
}
