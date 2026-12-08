import { useCallback, useMemo, useState } from 'react'
import AuthContext from './AuthContextValue'

const STORAGE_KEY = 'medislot-auth'

const emptyAuth = { user: null, token: null, role: null }

const readStoredAuth = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return emptyAuth

    const parsed = JSON.parse(stored)
    return {
      user: parsed.user || null,
      token: parsed.token || null,
      role: parsed.role || parsed.user?.role || null,
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem('token')
    return emptyAuth
  }
}

export default function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth)

  const login = useCallback((userData, token) => {
    const nextAuth = { user: userData, token, role: userData.role }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth))
    localStorage.removeItem('token')
    setAuth(nextAuth)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem('token')
    setAuth(emptyAuth)
  }, [])

  const value = useMemo(
    () => ({ ...auth, login, logout }),
    [auth, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
