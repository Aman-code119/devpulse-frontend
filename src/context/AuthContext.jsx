import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import api from '../api/axios'
import {
  ACCESS_TOKEN_KEY,
  AUTH_EVENTS,
  clearStoredAuth,
  extractEmail,
  extractMustChangePassword,
  extractRole,
  extractTokens,
  getStoredAuth,
  normalizeRole,
  sanitizeToken,
  setStoredTokens,
  setStoredUser,
} from '../utils/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => getStoredAuth())

  useEffect(() => {
    const handleForcedLogout = () => {
      clearStoredAuth()
      setAuthState({ accessToken: null, refreshToken: null, user: null })
    }

    const handleTokensUpdated = (event) => {
      const { accessToken, refreshToken, role } = event.detail || {}
      setAuthState((prev) => {
        const nextUser = prev.user
          ? { ...prev.user, role: role || prev.user.role }
          : role
            ? { email: extractEmail(null, accessToken), role, mustChangePassword: false }
            : null
        if (nextUser) {
          setStoredUser(nextUser)
        }
        return {
          accessToken: accessToken || prev.accessToken,
          refreshToken: refreshToken || prev.refreshToken,
          user: nextUser,
        }
      })
    }

    const syncStoredAuth = () => {
      setAuthState(getStoredAuth())
    }

    const handlePageShow = (event) => {
      if (event.persisted) {
        syncStoredAuth()
      }
    }

    window.addEventListener(AUTH_EVENTS.LOGOUT, handleForcedLogout)
    window.addEventListener(AUTH_EVENTS.TOKENS_UPDATED, handleTokensUpdated)
    window.addEventListener('storage', syncStoredAuth)
    window.addEventListener('pageshow', handlePageShow)

    return () => {
      window.removeEventListener(AUTH_EVENTS.LOGOUT, handleForcedLogout)
      window.removeEventListener(AUTH_EVENTS.TOKENS_UPDATED, handleTokensUpdated)
      window.removeEventListener('storage', syncStoredAuth)
      window.removeEventListener('pageshow', handlePageShow)
    }
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const response = await api.post('/Create/login', { email, password })
    const raw = response.data
    const payload = raw?.data ?? raw
    const { accessToken: rawAccess, refreshToken: rawRefresh } = extractTokens(payload)
    const accessToken = sanitizeToken(rawAccess)
    const refreshToken = sanitizeToken(rawRefresh)

    if (!accessToken) {
      throw new Error('Login succeeded but no access token was returned by the server.')
    }

    const role = extractRole(payload, accessToken)
    const userEmail = extractEmail(payload, accessToken, email)
    const mustChangePassword = extractMustChangePassword(payload)
    const user = { email: userEmail, role, mustChangePassword }

    setStoredTokens({ accessToken, refreshToken })
    setStoredUser(user)
    flushSync(() => {
      setAuthState({ accessToken, refreshToken, user })
    })

    return { accessToken, refreshToken, user, role, mustChangePassword, raw }
  }, [])

  const completeOAuthLogin = useCallback(
    ({
      accessToken: rawAccess,
      refreshToken: rawRefresh = null,
      role: rawRole = null,
      email: rawEmail = null,
      mustChangePassword: rawMustChange = false,
    }) => {
      const accessToken = sanitizeToken(rawAccess)
      const refreshToken = sanitizeToken(rawRefresh)
      if (!accessToken) {
        throw new Error('OAuth2 callback did not include an access token.')
      }

      const role = normalizeRole(rawRole) || extractRole(null, accessToken) || 'USER'
      const userEmail = extractEmail({ email: rawEmail }, accessToken, rawEmail)
      const mustChangePassword =
        rawMustChange === true || String(rawMustChange).toLowerCase() === 'true'
      const user = { email: userEmail, role, mustChangePassword }

      setStoredTokens({ accessToken, refreshToken })
      setStoredUser(user)
      flushSync(() => {
        setAuthState({ accessToken, refreshToken, user })
      })

      return { accessToken, refreshToken, user, role, mustChangePassword }
    },
    []
  )

  const signup = useCallback(async ({ name, email, password, otp }) => {
    const response = await api.post('/Create/newUser', { name, email, password, otp })
    const raw = response.data
    const payload = raw?.data ?? raw
    const { accessToken: rawAccess, refreshToken: rawRefresh } = extractTokens(payload)
    const accessToken = sanitizeToken(rawAccess)
    const refreshToken = sanitizeToken(rawRefresh)

    if (!accessToken) {
      throw new Error('Registration succeeded, but no access token was returned by the server.')
    }

    const role = extractRole(payload, accessToken) || 'USER'
    const userEmail = extractEmail(payload, accessToken, email)
    const mustChangePassword = extractMustChangePassword(payload)
    const user = { email: userEmail, role, mustChangePassword }

    setStoredTokens({ accessToken, refreshToken })
    setStoredUser(user)
    flushSync(() => {
      setAuthState({ accessToken, refreshToken, user })
    })

    return { accessToken, refreshToken, user, role, mustChangePassword, raw }
  }, [])

  const completeForcedPasswordChange = useCallback(() => {
    flushSync(() => {
      setAuthState((prev) => {
        if (!prev.user) return prev
        const nextUser = { ...prev.user, mustChangePassword: false }
        setStoredUser(nextUser)
        return { ...prev, user: nextUser }
      })
    })
  }, [])

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem(ACCESS_TOKEN_KEY)) {
        await api.post('/Create/logout')
      }
    } catch {
      // Clear local session even if server-side token is already expired or invalid
    } finally {
      clearStoredAuth()
      setAuthState({ accessToken: null, refreshToken: null, user: null })
    }
  }, [])

  const value = useMemo(() => {
    const role = authState.user?.role || null
    const isAuthenticated = Boolean(authState.accessToken && authState.user)
    const mustChangePassword = Boolean(authState.user?.mustChangePassword)

    return {
      user: authState.user,
      accessToken: authState.accessToken,
      refreshToken: authState.refreshToken,
      role,
      isAuthenticated,
      mustChangePassword,
      login,
      completeOAuthLogin,
      signup,
      completeForcedPasswordChange,
      logout,
    }
  }, [
    authState,
    login,
    completeOAuthLogin,
    signup,
    completeForcedPasswordChange,
    logout,
  ])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
