import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { Search, User, Heart, ShoppingBag } from 'lucide-react'
import { Logo, Modal, Button } from '@/components/ui'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { useAuth } from '@/context/AuthContext'
import { useSettings } from '@/context/SettingsContext'
import { MAIN_NAV } from './nav'
import { cx } from '@/utils/format'

function CountBadge({ n }) {
  if (!n) return null
  return (
    <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-berry-600 px-1 text-[11px] font-bold leading-5 text-white" aria-hidden>
      {n > 99 ? '99+' : n}
    </span>
  )
}

function HeaderIcon({ to, label, children, count, className }) {
  return (
    <Link to={to} aria-label={count ? `${label} (${count})` : label} title={label} className={cx('neo-sm relative grid size-10 place-items-center rounded-full text-plum-700 transition hover:text-berry-600 active:shadow-[var(--shadow-neo-in)]', className)}>
      {children}
      <CountBadge n={count} />
    </Link>
  )
}

export function SearchDialog({ open, onClose }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const submit = (e) => {
    e.preventDefault()
    onClose()
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`)
  }
  return (
    <Modal open={open} onClose={onClose} title="Search products">
      <form onSubmit={submit} role="search" className="flex gap-2">
        <label htmlFor="site-search" className="sr-only">Search products</label>
        <input id="site-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “inositol” or “magnesium”" className="neo-in h-12 flex-1 rounded-full px-5 outline-none focus:ring-2 focus:ring-berry-400" />
        <Button type="submit" size="icon" aria-label="Search"><Search className="size-5" /></Button>
      </form>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {['Inositol', 'Magnesium', 'Iron', 'Tea', 'Gummies'].map((t) => (
          <button key={t} type="button" onClick={() => { onClose(); navigate(`/shop?q=${t.toLowerCase()}`) }} className="neo-sm rounded-full px-3 py-1.5 text-plum-700 hover:text-berry-700">{t}</button>
        ))}
      </div>
    </Modal>
  )
}

/** Clean, minimal sticky header. On mobile the bottom bar carries main navigation. */
export function Header() {
  const { count } = useCart()
  const wishlist = useWishlist()
  const { user } = useAuth()
  const { settings } = useSettings()
  const [searchOpen, setSearchOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname, search } = useLocation()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <>
      {settings.announcement && (
        <div className="bg-plum-800 px-4 py-2 text-center text-xs font-medium text-plum-50 sm:text-sm">{settings.announcement}</div>
      )}
      <header className={cx('sticky top-0 z-50 transition-all duration-300', scrolled ? 'glass border-x-0 border-t-0' : 'bg-surface')}>
        <div className="container-x flex h-[var(--header-h)] items-center gap-4">
          <Logo className="h-10 sm:h-11" />
          <nav aria-label="Main" className="ml-6 hidden flex-1 lg:block">
            <ul className="flex items-center gap-1">
              {MAIN_NAV.map((n) => {
                const active = n.to.includes('?') ? pathname + search === n.to : pathname.startsWith(n.to)
                return (
                  <li key={n.to}>
                    <NavLink to={n.to} aria-current={active ? 'page' : undefined} className={cx('rounded-full px-3.5 py-2 text-sm font-semibold transition', active ? 'neo-in text-berry-700' : 'text-plum-800 hover:text-berry-700')}>
                      {n.label}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={() => setSearchOpen(true)} aria-label="Search products" title="Search" className="neo-sm grid size-10 place-items-center rounded-full text-plum-700 hover:text-berry-600">
              <Search className="size-[18px]" />
            </button>
            <HeaderIcon to="/wishlist" label="Wishlist" count={wishlist.count} className="hidden sm:grid">
              <Heart className="size-[18px]" />
            </HeaderIcon>
            <HeaderIcon to={user ? '/account' : '/login'} label={user ? 'My account' : 'Log in'} className="hidden lg:grid">
              <User className="size-[18px]" />
            </HeaderIcon>
            <HeaderIcon to="/cart" label="Cart" count={count}>
              <ShoppingBag className="size-[18px]" />
            </HeaderIcon>
          </div>
        </div>
      </header>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
