import { useState } from 'react'
import { NavLink } from 'react-router'
import { Home, Store, ShoppingBag, User, Menu } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { MobileMenu } from './MobileMenu'
import { cx } from '@/utils/format'

const itemCls = ({ isActive }) =>
  cx('relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-semibold transition', isActive ? 'text-berry-700' : 'text-plum-800/80')

function Dot({ active }) {
  return <span className={cx('absolute -top-0.5 h-1 w-6 rounded-full bg-berry-600 transition', active ? 'opacity-100' : 'opacity-0')} aria-hidden />
}

/** Glass bottom navigation for phones and tablets: Home, Shop, Cart, Account, Menu. */
export function BottomNav() {
  const { count } = useCart()
  const { user } = useAuth()
  const [menu, setMenu] = useState(false)
  return (
    <>
      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(8px,env(safe-area-inset-bottom))] lg:hidden">
        <div className="glass mx-auto flex h-[calc(var(--bottom-nav-h)-8px)] max-w-md items-stretch rounded-[26px] px-1.5">
          <NavLink to="/" end className={itemCls}>
            {({ isActive }) => (<><Dot active={isActive} /><Home className="size-[22px]" aria-hidden />Home</>)}
          </NavLink>
          <NavLink to="/shop" className={itemCls}>
            {({ isActive }) => (<><Dot active={isActive} /><Store className="size-[22px]" aria-hidden />Shop</>)}
          </NavLink>
          <NavLink to="/cart" className={itemCls} aria-label={count ? `Cart, ${count} items` : 'Cart'}>
            {({ isActive }) => (
              <>
                <Dot active={isActive} />
                <span className="relative">
                  <ShoppingBag className="size-[22px]" aria-hidden />
                  {count > 0 && <span className="absolute -right-2.5 -top-1.5 grid min-w-[18px] place-items-center rounded-full bg-berry-600 px-1 text-[10px] font-bold leading-[18px] text-white" aria-hidden>{count}</span>}
                </span>
                Cart
              </>
            )}
          </NavLink>
          <NavLink to={user ? '/account' : '/login'} className={itemCls}>
            {({ isActive }) => (<><Dot active={isActive} /><User className="size-[22px]" aria-hidden />Account</>)}
          </NavLink>
          <button type="button" onClick={() => setMenu(true)} aria-haspopup="dialog" aria-expanded={menu} className={itemCls({ isActive: menu })}>
            <Menu className="size-[22px]" aria-hidden />Menu
          </button>
        </div>
      </nav>
      <MobileMenu open={menu} onClose={() => setMenu(false)} />
    </>
  )
}
