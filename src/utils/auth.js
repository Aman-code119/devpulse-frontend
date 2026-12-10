export const ACCESS_TOKEN_KEY = 'devpulse_access_token'
export const REFRESH_TOKEN_KEY = 'devpulse_refresh_token'
export const USER_STORAGE_KEY = 'devpulse_user'

export const AUTH_EVENTS = {
  LOGOUT: 'devpulse:auth-logout',
  TOKENS_UPDATED: 'devpulse:auth-tokens-updated',
}

/**
 * Safely decode a JWT payload without verifying signature (client-side claim inspection).
 */
export function decodeJwt(token) {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3) return null

  try {
    const base64Url = parts[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}

export function unwrapApiData(raw) {
  if (raw && typeof raw === 'object' && raw.data && typeof raw.data === 'object') {
    return raw.data
  }
  return raw
}

export function normalizeRole(rawRole) {
  if (!rawRole) return null

  const candidate = Array.isArray(rawRole) ? rawRole[0] : rawRole
  if (typeof candidate === 'object' && candidate !== null) {
    return normalizeRole(candidate.authority || candidate.role || candidate.name)
  }
  if (typeof candidate !== 'string') return null

  const firstRole = candidate.replace(/[[\]]/g, '').split(',')[0]
  const cleaned = firstRole.trim().toUpperCase().replace(/^ROLE_/, '')
  if (cleaned === 'ADMIN' || cleaned === 'USER') {
    return cleaned
  }
  return cleaned || null
}

export function extractTokens(raw) {
  const data = unwrapApiData(raw)
  if (!data || typeof data !== 'object') {
    return { accessToken: null, refreshToken: null }
  }

  const accessToken =
    data.accessToken ||
    data.token ||
    data.jwt ||
    data.access_token ||
    raw?.accessToken ||
    raw?.token ||
    null

  const refreshToken =
    data.refreshToken ||
    data.refresh_token ||
    raw?.refreshToken ||
    null

  return { accessToken, refreshToken }
}

export function extractRole(raw, accessToken) {
  const data = unwrapApiData(raw)
  const fromData =
    normalizeRole(data?.role) ||
    normalizeRole(data?.roles) ||
    normalizeRole(data?.user?.role) ||
    normalizeRole(data?.user?.roles) ||
    normalizeRole(raw?.role)

  if (fromData) return fromData

  const payload = decodeJwt(accessToken)
  if (!payload) return null

  return (
    normalizeRole(payload.role) ||
    normalizeRole(payload.roles) ||
    normalizeRole(payload.authorities) ||
    null
  )
}

export function extractEmail(raw, accessToken, fallbackEmail = null) {
  const data = unwrapApiData(raw)
  if (data?.email) return data.email
  if (data?.user?.email) return data.user.email
  if (raw?.email) return raw.email

  const payload = decodeJwt(accessToken)
  if (payload?.email) return payload.email
  if (typeof payload?.sub === 'string' && payload.sub.includes('@')) {
    return payload.sub
  }
  return fallbackEmail
}

export function extractMustChangePassword(raw) {
  const data = unwrapApiData(raw)
  return Boolean(data?.mustChangePassword ?? raw?.mustChangePassword)
}

export function extractResponseMessage(raw, fallback) {
  if (typeof raw === 'string' && raw.trim()) return raw
  if (raw && typeof raw === 'object' && typeof raw.message === 'string' && raw.message.trim()) {
    return raw.message
  }
  return fallback
}

export function sanitizeToken(token) {
  if (!token || typeof token !== 'string') return null
  const cleaned = token.replace(/^Bearer\s+/i, '').trim()
  return cleaned || null
}

export function getStoredAuth() {
  const accessToken = sanitizeToken(localStorage.getItem(ACCESS_TOKEN_KEY))
  const refreshToken = sanitizeToken(localStorage.getItem(REFRESH_TOKEN_KEY))
  let user = null

  try {
    const rawUser = localStorage.getItem(USER_STORAGE_KEY)
    user = rawUser ? JSON.parse(rawUser) : null
  } catch {
    user = null
  }

  if (accessToken && (!user || !user.role)) {
    const role = extractRole(null, accessToken)
    const email = extractEmail(null, accessToken, user?.email ?? null)
    if (role || email) {
      user = { email, role }
    }
  }

  return { accessToken, refreshToken, user }
}

export function setStoredTokens({ accessToken, refreshToken }) {
  const cleanAccess = sanitizeToken(accessToken)
  const cleanRefresh = sanitizeToken(refreshToken)
  if (cleanAccess) {
    localStorage.setItem(ACCESS_TOKEN_KEY, cleanAccess)
  }
  if (cleanRefresh) {
    localStorage.setItem(REFRESH_TOKEN_KEY, cleanRefresh)
  }
}

export function setStoredUser(user) {
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
  } else {
    localStorage.removeItem(USER_STORAGE_KEY)
  }
}

export function clearStoredAuth() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}

export function getDashboardPathByRole(role) {
  if (role === 'ADMIN') return '/admin/dashboard'
  if (role === 'USER') return '/user/dashboard'
  return '/login'
}

export function extractRawErrorMessage(error, fallback = '') {
  const data = error?.response?.data
  if (typeof data === 'string' && data.trim()) {
    return data.trim()
  }
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) return data.message.trim()
    if (typeof data.error === 'string' && data.error.trim()) return data.error.trim()
    if (typeof data.detail === 'string' && data.detail.trim()) return data.detail.trim()
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors.map((e) => e.defaultMessage || e.message || String(e)).join(', ')
    }
  }
  return error?.message || fallback
}

export function extractErrorMessage(error, fallback = 'An unexpected error occurred.') {
  const status = error?.response?.status
  const backendMsg = extractRawErrorMessage(error, '')

  if (status === 401) {
    return backendMsg
      ? `Session expired or unauthorized (401): ${backendMsg}. Please sign in again.`
      : 'Session expired or unauthorized (401). Please sign in again to continue.'
  }

  if (status === 403) {
    return backendMsg
      ? `Permission denied (403): ${backendMsg}. Your account lacks permission for this action or your session needs re-authentication.`
      : 'Permission denied (403): Your account does not have permission to access this API, or your session needs re-authentication.'
  }

  return backendMsg || fallback
}
