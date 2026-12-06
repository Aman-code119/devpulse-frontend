import api from '../api/axios'
import { findArrayInPayload, getApiId, normalizeStatus, unwrapPayload } from './apiHelpers'

export function isFailedTelemetryLog(log) {
  const st = normalizeStatus(log?.status)
  const code = Number(log?.statusCode)
  return (
    st === 'DOWN' ||
    st === 'ERROR' ||
    st === 'FAILED' ||
    (!Number.isNaN(code) && code >= 400) ||
    Boolean(log?.reason)
  )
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

  return { apis: apiList, logs: combined }
}
