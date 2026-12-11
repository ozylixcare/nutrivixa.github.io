import { createContext, useCallback, useContext } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'

const WishlistContext = createContext(null)

/** Wishlist of product ids (device-local in Phase 1; synced to account in Phase 2). */
export function WishlistProvider({ children }) {
  const [ids, setIds] = useLocalStorage('nv_wishlist', [])
  const has = useCallback((id) => ids.includes(id), [ids])
  const toggle = useCallback((id) => {
    let added = false
    setIds((list) => {
      added = !list.includes(id)
      return added ? [...list, id] : list.filter((x) => x !== id)
    })
    return !ids.includes(id)
  }, [ids, setIds])
  const remove = useCallback((id) => setIds((list) => list.filter((x) => x !== id)), [setIds])
  return <WishlistContext.Provider value={{ ids, has, toggle, remove, count: ids.length }}>{children}</WishlistContext.Provider>
}

export const useWishlist = () => useContext(WishlistContext)
