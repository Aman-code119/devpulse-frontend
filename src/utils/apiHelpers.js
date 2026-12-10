export function unwrapPayload(responseOrData) {
  const raw =
    responseOrData && typeof responseOrData === 'object' && 'data' in responseOrData && 'status' in responseOrData
      ? responseOrData.data
      : responseOrData

  if (raw && typeof raw === 'object' && 'data' in raw && raw.data !== undefined) {
    return raw.data
  }
  return raw
}

export function extractApiMessage(responseOrData, fallback = '') {
  const raw =
    responseOrData && typeof responseOrData === 'object' && 'data' in responseOrData && 'status' in responseOrData
      ? responseOrData.data
      : responseOrData

  if (typeof raw === 'string' && raw.trim()) return raw
  if (raw && typeof raw === 'object' && typeof raw.message === 'string' && raw.message.trim()) {
    return raw.message
  }
  return fallback
}

const API_LIST_KEYS = [
  'apis',
  'apiList',
  'monitoredApis',
  'monitoringApis',
  'requestMonitoringApis',
  'userApis',
  'apiDetails',
  'items',
]

export function findArrayInPayload(payload, preferredKeys = API_LIST_KEYS) {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== 'object') return []

  for (const key of preferredKeys) {
    if (Array.isArray(payload[key])) {
      return payload[key]
    }
  }

  for (const value of Object.values(payload)) {
    if (Array.isArray(value)) {
      return value
    }
  }

  return []
}

export function getApiId(item) {
  if (!item || typeof item !== 'object') return null
  return item.Id ?? item.id ?? item.apiId ?? item.requestApiId ?? null
}

export function isApiActive(item) {
  if (!item || typeof item !== 'object') return true
  if (typeof item.active === 'boolean') return item.active
  if (typeof item.isActive === 'boolean') return item.isActive
  if (typeof item.enabled === 'boolean') return item.enabled
  if (typeof item.status === 'boolean') return item.status
  if (typeof item.activeStatus === 'boolean') return item.activeStatus
  if (typeof item.status === 'string') {
    const upper = item.status.toUpperCase()
    if (upper === 'INACTIVE' || upper === 'DISABLED' || upper === 'FALSE') return false
  }
  return true
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)
}

export function formatResponseTime(value) {
  if (value === null || value === undefined || value === '') return '—'
  const num = Number(value)
  if (Number.isNaN(num)) return String(value)
  return `${num} ms`
}

export function normalizeStatus(value) {
  if (typeof value !== 'string') return ''
  return value.trim().toUpperCase()
}

const UP_STATUS_VALUES = new Set([
  'UP',
  'OK',
  'HEALTHY',
  'SUCCESS',
  'SUCCEEDED',
  'ACTIVE',
  'RESOLVED',
  'RESOLVE',
])

const DOWN_STATUS_VALUES = new Set([
  'DOWN',
  'ERROR',
  'FAILED',
  'FAIL',
  'UNHEALTHY',
  'TIMEOUT',
  'OPEN',
])

export function deriveMonitorHealthStatus(entry) {
  if (!entry) return 'UNKNOWN'

  if (typeof entry === 'string') {
    const upper = normalizeStatus(entry)
    if (UP_STATUS_VALUES.has(upper)) return 'UP'
    if (DOWN_STATUS_VALUES.has(upper)) return 'DOWN'
    return upper || 'UNKNOWN'
  }

  if (typeof entry !== 'object') return 'UNKNOWN'

  const rawCode = entry.statusCode ?? entry.httpStatus ?? entry.code
  const code =
    rawCode !== null && rawCode !== undefined && rawCode !== '' ? Number(rawCode) : NaN

  if (!Number.isNaN(code)) {
    if (code >= 200 && code < 300) return 'UP'
    if (code >= 400 || code === 0) return 'DOWN'
  }

  const rawStatus = entry.currentStatus ?? entry.status ?? entry.healthStatus
  if (typeof rawStatus === 'boolean') {
    return rawStatus ? 'UP' : 'DOWN'
  }
  if (typeof rawStatus === 'string') {
    const upper = normalizeStatus(rawStatus)
    if (UP_STATUS_VALUES.has(upper)) return 'UP'
    if (DOWN_STATUS_VALUES.has(upper)) return 'DOWN'
    return upper || 'UNKNOWN'
  }

  return 'UNKNOWN'
}

export function getApiHealthStatus(apiItem) {
  if (!apiItem || typeof apiItem !== 'object') return 'UNKNOWN'
  const raw = apiItem.currentStatus
  if (typeof raw === 'string' && raw.trim()) {
    return deriveMonitorHealthStatus(raw)
  }
  return 'UNKNOWN'
}

export function isFailureEntry(entry) {
  return deriveMonitorHealthStatus(entry) === 'DOWN'
}

export function formatDiagnosticText(text) {
  if (text === null || text === undefined) return ''
  return String(text)
    .trim()
    .replace(/([a-z]{2,})([.!?])([A-Z])/g, '$1$2 $3')
}

export function computeAvgLatencyDisplay(stats, logs = []) {
  const dtoVal =
    stats?.avgLatency ??
    stats?.averageLatency ??
    stats?.avgResponseTime ??
    stats?.averageResponseTime
  if (dtoVal !== null && dtoVal !== undefined && dtoVal !== '' && !Number.isNaN(Number(dtoVal))) {
    return `${Math.round(Number(dtoVal))} ms`
  }

  if (Array.isArray(logs) && logs.length > 0) {
    const valid = logs
      .map((entry) => Number(entry?.responseTime))
      .filter((num) => Number.isFinite(num) && num >= 0)
    if (valid.length > 0) {
      const avg = Math.round(valid.reduce((sum, n) => sum + n, 0) / valid.length)
      return `${avg} ms`
    }
  }

  return '— ms'
}
