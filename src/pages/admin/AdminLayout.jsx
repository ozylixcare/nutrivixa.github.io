import { useState } from 'react'
import { NavLink, Navigate, Outlet, useNavigate, Link } from 'react-router'
import { LayoutDashboard, Package, FolderTree, Layers, BadgePercent, Boxes, ShoppingCart, RotateCcw, Users, Star, Ticket, Newspaper, GalleryHorizontal, Images, FileText, Settings, LogOut, Menu, Flower2, HelpCircle, ExternalLink } from 'lucide-react'
import { Logo, Drawer, Seo } from '@/components/ui'
import { adminService } from '@/services'
import { cx } from '@/utils/format'

export const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { group: 'Catalogue' },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/concerns', label: 'Concerns', icon: Flower2 },
  { to: '/admin/variants', label: 'Variants', icon: Layers },
  { to: '/admin/price-tiers', label: 'Price tiers', icon: BadgePercent },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { group: 'Sales' },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/returns', label: 'Returns & refunds', icon: RotateCcw },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { group: 'Content' },
  { to: '/admin/blog', label: 'Blog', icon: Newspaper },
  { to: '/admin/banners', label: 'Banners', icon: GalleryHorizontal },
  { to: '/admin/images', label: 'Images', icon: Images },
  { to: '/admin/faq', label: 'FAQ', icon: HelpCircle },
  { to: '/admin/pages', label: 'Page content', icon: FileText },
  { to: '/admin/settings', label: 'Site settings', icon: Settings },
]

export const isAdmin = () => !!localStorage.getItem('nv_admin_token')

function NavList({ onNavigate }) {
  return (
    <ul className="space-y-1">
      {ADMIN_NAV.map((n) =>
        n.group ? (
          <li key={n.group} className="px-3 pb-1 pt-4 text-[11px] font-bold uppercase tracking-widest text-plum-400">{n.group}</li>
        ) : (
          <li key={n.to}>
            <NavLink to={n.to} end={n.end} onClick={onNavigate} className={({ isActive }) => cx('flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition', isActive ? 'neo-in text-berry-700' : 'text-plum-800 hover:bg-white/60')}>
              <n.icon className="size-4" aria-hidden /> {n.label}
            </NavLink>
          </li>
        ),
      )}
    </ul>
  )
}

/** Admin shell: sidebar on desktop, drawer on mobile. */
export default function AdminLayout() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  if (!isAdmin()) return <Navigate to="/admin/login" replace />
  const logout = async () => {
    await adminService.logout()
    navigate('/admin/login')
  }
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      <Seo title="Admin" noindex />
      <aside className="flat sticky top-0 hidden h-dvh flex-col overflow-y-auto rounded-r-[2rem] p-4 lg:flex">
        <Logo className="h-12" />
        <p className="mt-1 px-1 text-xs font-bold uppercase tracking-widest text-berry-600">Admin panel</p>
        <nav aria-label="Admin" className="mt-4 flex-1"><NavList /></nav>
        <div className="mt-4 space-y-1 border-t border-line pt-3">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-plum-800 hover:bg-white/60"><ExternalLink className="size-4" /> View store</Link>
          <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-plum-800 hover:bg-white/60"><LogOut className="size-4" /> Log out</button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flat shadow-[var(--shadow-glass)] sticky top-0 z-30 flex items-center gap-3 px-4 py-3 lg:hidden">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" className="neo-sm grid size-10 place-items-center rounded-full text-plum-800"><Menu className="size-5" /></button>
          <Logo className="h-9" />
          <span className="text-xs font-bold uppercase tracking-widest text-berry-600">Admin</span>
        </header>
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
          Phase 1 design preview. Changes are saved in this browser only and are not connected to a server yet.
        </div>
        <main id="main" className="p-4 sm:p-6 lg:p-10"><Outlet /></main>
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} title="Admin menu" side="left"
        footer={<button type="button" onClick={logout} className="flex items-center gap-2 text-sm font-semibold text-plum-800"><LogOut className="size-4" /> Log out</button>}>
        <NavList onNavigate={() => setOpen(false)} />
      </Drawer>
    </div>
  )
}
