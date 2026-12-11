import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router'
import { User, MapPin, Package, RotateCcw, Heart, Trash2, LogOut } from 'lucide-react'
import { PageLoader, Seo } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { cx } from '@/utils/format'

const LINKS = [
  { to: '/account', label: 'Profile', icon: User, end: true },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
  { to: '/account/orders', label: 'Orders & tracking', icon: Package },
  { to: '/account/returns', label: 'Returns & refunds', icon: RotateCcw },
  { to: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/account/delete', label: 'Delete account', icon: Trash2 },
]

/** Redirects to login when there is no session. */
export function RequireAuth({ children }) {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <PageLoader />
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  return children
}

export default function AccountLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <RequireAuth>
      <Seo title="My account" noindex />
      <div className="container-x py-8 sm:py-12">
        <div className="mb-8">
          <p className="eyebrow">My account</p>
          <h1 className="mt-1 text-3xl sm:text-4xl">Hello, {user?.name?.split(' ')[0]}</h1>
        </div>
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <nav aria-label="Account" className="no-scrollbar -mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            <ul className="flex gap-2 lg:flat lg:flex-col lg:rounded-3xl lg:p-3">
              {LINKS.map((l) => (
                <li key={l.to} className="shrink-0">
                  <NavLink to={l.to} end={l.end} className={({ isActive }) => cx('flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition', isActive ? 'neo-in text-berry-700' : 'neo-sm text-plum-800 hover:text-berry-700 lg:shadow-none')}>
                    <l.icon className="size-4" aria-hidden /> {l.label}
                  </NavLink>
                </li>
              ))}
              <li className="shrink-0">
                <button type="button" onClick={async () => { await logout(); navigate('/') }} className="neo-sm flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-plum-800 hover:text-berry-700 lg:shadow-none">
                  <LogOut className="size-4" aria-hidden /> Log out
                </button>
              </li>
            </ul>
          </nav>
          <div className="min-w-0"><Outlet /></div>
        </div>
      </div>
    </RequireAuth>
  )
}
