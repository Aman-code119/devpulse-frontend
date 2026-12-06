import api from '../api/axios'
import {
  deriveMonitorHealthStatus,
  findArrayInPayload,
  getApiId,
  isFailureEntry,
  unwrapPayload,
} from './apiHelpers'

export function isFailedTelemetryLog(log) {
  return isFailureEntry(log)
}

export async function fetchAggregatedMonitoringData() {
  const apisRes = await api.get('/checklog/user/apis')
  const apisPayload = unwrapPayload(apisRes)
  const apiList = Array.isArray(apisPayload) ? apisPayload : findArrayInPayload(apisPayload)

  if (apiList.length === 0) {
    return { apis: [], logs: [] }
  }

  const targetApis = apiList.filter((item) => getApiId(item) !== null).slice(0, 10)
  const logResults = await Promise.allSettled(
    targetApis.map((item) => api.get(`/checklog/user/monitorlog/${getApiId(item)}`))
  )

  const combined = []
  logResults.forEach((res, idx) => {
    if (res.status !== 'fulfilled') return
    const parentApi = targetApis[idx]
    const parentId = getApiId(parentApi)
    const payload = unwrapPayload(res.value)
    const list = Array.isArray(payload) ? payload : findArrayInPayload(payload)
    list.forEach((entry) => {
      combined.push({
        ...entry,
        status: deriveMonitorHealthStatus(entry),
        apiId: parentId,
        apiName: entry.apiName || parentApi.apiName,
        url: entry.url || parentApi.url,
        method: entry.method || parentApi.method,
      })
    })
  })

  combined.sort((a, b) => {
    const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0
    const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0
    return tb - ta
  })

  // Re-sync Monitored APIs list after log fetch so currentStatus and Live Endpoint Stream match
  let syncedApis = apiList
  try {
    const freshApisRes = await api.get('/checklog/user/apis')
    const freshPayload = unwrapPayload(freshApisRes)
    const freshList = Array.isArray(freshPayload)
      ? freshPayload
      : findArrayInPayload(freshPayload)
    if (freshList.length > 0 || apiList.length === 0) {
      syncedApis = freshList
    }
  } catch {
    // Keep initial list if re-sync fails
  }

  return { apis: syncedApis, logs: combined }
}
