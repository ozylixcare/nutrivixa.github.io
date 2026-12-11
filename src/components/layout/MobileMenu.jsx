import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ChevronRight, Heart, LogIn, LogOut, User, Download, Share } from 'lucide-react'
import { Drawer, Logo } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useWishlist } from '@/context/WishlistContext'
import { FOOTER_NAV } from './nav'
import { useAsync } from '@/hooks/useAsync'
import { catalogService } from '@/services'

/** Offers "Install app": the browser prompt where supported, or the iPhone steps in Safari. */
function InstallApp() {
  const standalone = typeof window !== 'undefined' && (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone)
  const ios = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent)
  const [prompt, setPrompt] = useState(() => window.__nvInstallPrompt || null)
  useEffect(() => {
    const on = () => setPrompt(window.__nvInstallPrompt)
    window.addEventListener('nv-installable', on)
    return () => window.removeEventListener('nv-installable', on)
  }, [])
  if (standalone || (!prompt && !ios)) return null
  return (
    <div className="flat mb-6 rounded-2xl p-4">
      <p className="flex items-center gap-2 text-sm font-bold text-plum-900"><Download className="size-4" aria-hidden /> Get the Nutrivixa app</p>
      {prompt ? (
        <button type="button" onClick={async () => { prompt.prompt(); await prompt.userChoice; window.__nvInstallPrompt = null; setPrompt(null) }} className="mt-3 w-full rounded-full bg-plum-800 py-2.5 text-sm font-semibold text-white">
          Install on this phone
        </button>
      ) : (
        <p className="mt-2 text-sm text-ink-soft">In Safari, tap <Share className="inline size-4 align-text-bottom" aria-label="Share" /> Share, then <strong>Add to Home Screen</strong>. It opens full screen like an app.</p>
      )}
    </div>
  )
}

/** Full-site menu in a drawer, opened from the bottom bar. */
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
      <InstallApp />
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
