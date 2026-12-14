import { createContext, startTransition, useCallback, useContext, useMemo, useState } from 'react'
import * as auth from '@/services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => auth.getSession())

  const login = useCallback(async (email, password) => {
    const u = await auth.login(email, password)
    setUser(u)
    return u
  }, [])

  /**
   * Instant demo role switch. `beforeCommit` (e.g. a navigate call) runs in the same
   * transition as the user change, so route guards never see the new role on the old page.
   */
  const switchRole = useCallback(async (email, beforeCommit) => {
    const u = await auth.loginAsDemo(email)
    startTransition(() => {
      beforeCommit?.(u)
      setUser(u)
    })
    return u
  }, [])

  const register = useCallback(async (data) => {
    const u = await auth.register(data)
    setUser(u)
    return u
  }, [])

  const logout = useCallback((beforeCommit) => {
    auth.logout()
    startTransition(() => {
      beforeCommit?.()
      setUser(null)
    })
  }, [])

  const updateProfile = useCallback(async (patch) => {
    const u = await auth.updateProfile(user.id, patch)
    setUser(u)
    return u
  }, [user])

  const value = useMemo(
    () => ({ user, login, logout, register, switchRole, updateProfile, isStaff: user?.role === 'admin' || user?.role === 'receptionist' }),
    [user, login, logout, register, switchRole, updateProfile],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
