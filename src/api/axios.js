import axios from 'axios'
import {
  ACCESS_TOKEN_KEY,
  AUTH_EVENTS,
  REFRESH_TOKEN_KEY,
  clearStoredAuth,
  extractRole,
  extractTokens,
  sanitizeToken,
  setStoredTokens,
} from '../utils/auth'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

const PUBLIC_ENDPOINTS = [
  '/Create/login',
  '/Create/send-register-otp',
  '/Create/newUser',
  '/Create/request-forgot-Password',
  '/Create/verifyOTP',
  '/checklog/refresh-token',
  '/api/trial/check',
]

function isPublicEndpoint(url = '') {
  return PUBLIC_ENDPOINTS.some((endpoint) => url.includes(endpoint))
}

function attachBearerToken(config, token) {
  const cleanToken = sanitizeToken(token)
  if (!cleanToken) return
  if (!config.headers) {
    config.headers = {}
  }
  if (typeof config.headers.set === 'function') {
    config.headers.set('Authorization', `Bearer ${cleanToken}`)
  } else {
    config.headers.Authorization = `Bearer ${cleanToken}`
  }
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

let isRefreshing = false
let failedQueue = []

function processQueue(error, newAccessToken = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error)
    } else {
      resolve(newAccessToken)
    }
  })
  failedQueue = []
}

api.interceptors.request.use(
  (config) => {
    if (!isPublicEndpoint(config.url)) {
      const accessToken = sanitizeToken(localStorage.getItem(ACCESS_TOKEN_KEY))
      if (accessToken) {
        attachBearerToken(config, accessToken)
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isPublicEndpoint(originalRequest.url)
    ) {
      return Promise.reject(error)
    }

    const storedRefreshToken = sanitizeToken(localStorage.getItem(REFRESH_TOKEN_KEY))
    if (!storedRefreshToken) {
      clearStoredAuth()
      window.dispatchEvent(new CustomEvent(AUTH_EVENTS.LOGOUT))
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      }).then((newAccessToken) => {
        attachBearerToken(originalRequest, newAccessToken)
        return api(originalRequest)
      })
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const refreshResponse = await axios.post(
        `${API_BASE_URL}/checklog/refresh-token`,
        { refreshToken: storedRefreshToken },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )

      const { accessToken: newAccessToken, refreshToken: newRefreshToken } = extractTokens(
        refreshResponse.data
      )
      const cleanAccess = sanitizeToken(newAccessToken)

      if (!cleanAccess) {
        throw new Error('Refresh token response did not contain an access token.')
      }

      const nextRefreshToken = sanitizeToken(newRefreshToken) || storedRefreshToken
      setStoredTokens({
        accessToken: cleanAccess,
        refreshToken: nextRefreshToken,
      })

      const derivedRole = extractRole(refreshResponse.data, cleanAccess)
      window.dispatchEvent(
        new CustomEvent(AUTH_EVENTS.TOKENS_UPDATED, {
          detail: {
            accessToken: cleanAccess,
            refreshToken: nextRefreshToken,
            role: derivedRole,
          },
        })
      )

      processQueue(null, cleanAccess)

      attachBearerToken(originalRequest, cleanAccess)
      return api(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError, null)
      clearStoredAuth()
      window.dispatchEvent(new CustomEvent(AUTH_EVENTS.LOGOUT))
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)

export default api
