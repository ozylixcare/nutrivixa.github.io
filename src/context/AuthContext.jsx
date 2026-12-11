import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authService } from '@/services'

const AuthContext = createContext(null)

/** Customer session (mock in Phase 1, cookie session in Phase 2). */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    authService
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setReady(true))
  }, [])

  const login = useCallback(async (email, password) => {
    const { user } = await authService.login(email, password)
    setUser(user)
    return user
  }, [])
  const register = useCallback(async (data) => {
    const { user } = await authService.register(data)
    setUser(user)
    return user
  }, [])
  const logout = useCallback(async () => {
    await authService.logout().catch(() => {})
    setUser(null)
  }, [])

  return <AuthContext.Provider value={{ user, ready, login, register, logout, setUser }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
