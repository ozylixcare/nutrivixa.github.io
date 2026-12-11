import { Link } from 'react-router'
import { ChevronRight, Heart, LogIn, LogOut, User } from 'lucide-react'
import { Drawer, Logo } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useWishlist } from '@/context/WishlistContext'
import { FOOTER_NAV } from './nav'
import { useAsync } from '@/hooks/useAsync'
import { catalogService } from '@/services'

/** Full-site menu in a glass drawer, opened from the bottom bar. */
export function MobileMenu({ open, onClose }) {
  const { user, logout } = useAuth()
  const wishlist = useWishlist()
  const { data: concerns = [] } = useAsync(() => (open ? catalogService.listConcerns() : []), [open])
  const L = ({ to, children }) => (
    <Link to={to} onClick={onClose} className="flex items-center justify-between rounded-xl px-3 py-2.5 text-[15px] font-medium text-plum-900 hover:bg-white/70">
      {children}
      <ChevronRight className="size-4 text-plum-300" aria-hidden />
    </Link>
  )
  return (
    <Drawer open={open} onClose={onClose} title="Menu" side="right">
      <div className="mb-5"><Logo className="h-12" linked={false} /></div>
      <div className="neo-sm mb-6 rounded-2xl p-3">
        {user ? (
          <>
            <p className="px-3 pb-2 text-sm text-ink-soft">Hello, <strong className="text-plum-800">{user.name?.split(' ')[0]}</strong></p>
            <L to="/account"><span className="flex items-center gap-2"><User className="size-4" /> My account</span></L>
            <L to="/wishlist"><span className="flex items-center gap-2"><Heart className="size-4" /> Wishlist ({wishlist.count})</span></L>
            <button type="button" onClick={() => { logout(); onClose() }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-[15px] font-medium text-plum-900 hover:bg-white/70">
              <LogOut className="size-4" /> Log out
            </button>
          </>
        ) : (
          <>
            <L to="/login"><span className="flex items-center gap-2"><LogIn className="size-4" /> Log in or register</span></L>
            <L to="/wishlist"><span className="flex items-center gap-2"><Heart className="size-4" /> Wishlist ({wishlist.count})</span></L>
          </>
        )}
      </div>
      <p className="eyebrow mb-2 px-3">Shop by concern</p>
      <div className="mb-6">
        {(concerns || []).map((c) => <L key={c.id} to={`/shop?concern=${c.slug}`}>{c.name}</L>)}
      </div>
      {FOOTER_NAV.map((group) => (
        <div key={group.title} className="mb-6">
          <p className="eyebrow mb-2 px-3">{group.title}</p>
          {group.links.map((l) => <L key={l.to} to={l.to}>{l.label}</L>)}
        </div>
      ))}
    </Drawer>
  )
}
