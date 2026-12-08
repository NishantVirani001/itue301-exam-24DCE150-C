import { useEffect, useMemo, useState } from 'react'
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
    return emptyAuth
  }
}

export default function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth)

  useEffect(() => {
    if (auth.token) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(auth))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [auth])

  const value = useMemo(
    () => ({
      ...auth,
      login: (userData, token) => {
        setAuth({ user: userData, token, role: userData.role })
      },
      logout: () => setAuth(emptyAuth),
    }),
    [auth]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
