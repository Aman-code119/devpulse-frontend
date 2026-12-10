import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Layers,
  Lightbulb,
  List,
  Pause,
  Play,
  RefreshCw,
  Search,
} from 'lucide-react'
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import api from '../api/axios'
import AppLayout from '../components/AppLayout'
import BackButton from '../components/BackButton'
import FormAlert from '../components/FormAlert'
import IncidentDrawer from '../components/IncidentDrawer'
import { HealthBadge, MethodBadge } from '../components/StatusBadge'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { useApiStatusToggle } from '../hooks/useApiStatusToggle'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import {
  deriveMonitorHealthStatus,
  findArrayInPayload,
  formatDateTime,
  formatDiagnosticText,
  formatResponseTime,
  getApiHealthStatus,
  getApiId,
  isApiActive,
  isFailureEntry,
  unwrapPayload,
} from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'

const TIME_RANGES = [
  { id: 'ALL', label: 'All' },
  { id: 'TODAY', label: 'Today' },
  { id: '7D', label: 'Last 7 Days' },
]

const STATUS_FILTERS = ['ALL', 'UP', 'DOWN']

export default function ApiDetailsPage() {
  const { apiId } = useParams()
  const location = useLocation()
  const { preferences, accent, isCompact, cardSurfaceClass, setWorkspaceMode } = useUiPreferences()
  const thresholdMs = preferences.latencyThresholdMs || 300
  const mode = preferences.workspaceMode || 'executive'
  const isDevops = mode === 'devops'
  const isWarRoom = mode === 'warroom'

  const passedApi = location.state?.api || null

  const [resolvedApiMeta, setResolvedApiMeta] = useState(passedApi)
  const [currentMonitoring, setCurrentMonitoring] = useState(null)
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')

  // Client-side log filters & view mode
  const [viewMode, setViewMode] = useState('GROUPED')
  const [timeRange, setTimeRange] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedErrorKey, setSelectedErrorKey] = useState(null)
  const [referenceTimestamp, setReferenceTimestamp] = useState(() => Date.now())

  // Expanded log row key & 3-Part Incident Drawer
  const [expandedRowKey, setExpandedRowKey] = useState(null)
  const [activeIncident, setActiveIncident] = useState(null)

  const fetchDetails = useCallback(async () => {
    setLoading(true)
    setError('')
    setReferenceTimestamp(Date.now())

    const [currentRes, logsRes] = await Promise.allSettled([
      api.get(`/checklog/user/current-monitoring/${apiId}`),
      api.get(`/checklog/user/monitorlog/${apiId}`),
    ])

    if (currentRes.status === 'fulfilled') {
      const currentData = unwrapPayload(currentRes.value)
      setCurrentMonitoring(currentData && typeof currentData === 'object' ? currentData : null)
    } else {
      setError(
        extractErrorMessage(currentRes.reason, 'Failed to fetch current monitoring status.')
      )
    }

    if (logsRes.status === 'fulfilled') {
      const logsData = unwrapPayload(logsRes.value)
      const list = Array.isArray(logsData) ? logsData : findArrayInPayload(logsData)
      setLogs(list)
    } else {
      setError((prev) =>
        prev || extractErrorMessage(logsRes.reason, 'Failed to fetch monitoring logs.')
      )
    }

    try {
      const apisRes = await api.get('/checklog/user/apis')
      const apisData = unwrapPayload(apisRes)
      const list = Array.isArray(apisData) ? apisData : findArrayInPayload(apisData)
      const match = list.find((item) => String(getApiId(item)) === String(apiId))
      if (match) {
        setResolvedApiMeta(match)
      }
    } catch {
      // Keep existing metadata if /user/apis sync fails
    }

    setLoading(false)
  }, [apiId])

  useEffect(() => {
    fetchDetails()
  }, [fetchDetails])

  useAutoRefresh(fetchDetails)

  const { togglingId, toggleStatus } = useApiStatusToggle({
    onSuccess: async (msg) => {
      setError('')
      setStatusMessage(msg)
      await fetchDetails()
    },
    onError: (msg) => {
      setStatusMessage('')
      setError(msg)
    },
  })

  // Latest diagnostic insight (prioritize genuine failures; show healthy check info cleanly when UP)
  const latestDiagnostic = useMemo(() => {
    const currentFailed = isFailureEntry(currentMonitoring)
    if (currentFailed) {
      return {
        isHealthy: false,
        source: 'Current Check',
        status: deriveMonitorHealthStatus(currentMonitoring),
        statusCode: currentMonitoring.statusCode,
        createdAt: currentMonitoring.createdAt || currentMonitoring.checkedAt,
        reason: currentMonitoring.reason,
        suggestion: currentMonitoring.suggestion,
      }
    }

    const sortedLogs = [...logs].sort((a, b) => {
      const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0
      const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0
      return tb - ta
    })

    if (
      currentMonitoring &&
      (currentMonitoring.reason || currentMonitoring.suggestion)
    ) {
      return {
        isHealthy: true,
        source: 'Current Check',
        status: deriveMonitorHealthStatus(currentMonitoring),
        statusCode: currentMonitoring.statusCode,
        createdAt: currentMonitoring.createdAt || currentMonitoring.checkedAt,
        reason: currentMonitoring.reason,
        suggestion: currentMonitoring.suggestion,
      }
    }

    const failureLog = sortedLogs.find((log) => isFailureEntry(log))
    if (failureLog) {
      return {
        isHealthy: false,
        source: 'Latest Failure Log',
        status: deriveMonitorHealthStatus(failureLog),
        statusCode: failureLog.statusCode,
        createdAt: failureLog.createdAt,
        reason: failureLog.reason,
        suggestion: failureLog.suggestion,
      }
    }

    const annotatedHealthy = sortedLogs.find((log) => log.reason || log.suggestion)
    if (!annotatedHealthy) return null

    return {
      isHealthy: true,
      source: 'Latest Check',
      status: deriveMonitorHealthStatus(annotatedHealthy),
      statusCode: annotatedHealthy.statusCode,
      createdAt: annotatedHealthy.createdAt,
      reason: annotatedHealthy.reason,
      suggestion: annotatedHealthy.suggestion,
    }
  }, [currentMonitoring, logs])

  // Compact Error Summary grouped from fetched logs (failures only)
  const errorSummaryGroups = useMemo(() => {
    const map = new Map()
    logs.forEach((log) => {
      if (!isFailureEntry(log)) return

      const codePart = log.statusCode ?? 'ERR'
      const reasonPart = log.reason ? formatDiagnosticText(log.reason) : 'Request failed'
      const key = `${codePart}::${reasonPart}`

      const existing = map.get(key)
      if (existing) {
        existing.count += 1
      } else {
        map.set(key, {
          key,
          statusCode: codePart,
          reason: reasonPart,
          count: 1,
        })
      }
    })

    return Array.from(map.values()).sort((a, b) => b.count - a.count)
  }, [logs])

  const filteredLogs = useMemo(() => {
    const now = new Date(referenceTimestamp)
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const sevenDaysAgo = referenceTimestamp - 7 * 24 * 60 * 60 * 1000
    const q = searchQuery.trim().toLowerCase()

    return [...logs]
      .sort((a, b) => {
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0
        return tb - ta
      })
      .filter((log) => {
        const st = deriveMonitorHealthStatus(log)
        if (statusFilter !== 'ALL' && st !== statusFilter) return false

        if (timeRange !== 'ALL' && log.createdAt) {
          const ts = new Date(log.createdAt).getTime()
          if (!Number.isNaN(ts)) {
            if (timeRange === 'TODAY' && ts < startOfToday) return false
            if (timeRange === '7D' && ts < sevenDaysAgo) return false
          }
        }

        if (selectedErrorKey) {
          const codePart = log.statusCode ?? 'ERR'
          const reasonPart = log.reason ? formatDiagnosticText(log.reason) : 'Request failed'
          if (`${codePart}::${reasonPart}` !== selectedErrorKey) return false
        }

        if (q) {
          const haystack = [st, log.statusCode, log.reason, log.suggestion]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
          if (!haystack.includes(q)) return false
        }

        return true
      })
  }, [logs, statusFilter, timeRange, selectedErrorKey, searchQuery, referenceTimestamp])

  // Collapse consecutive identical logs (status + statusCode + reason) for Grouped View
  const groupedLogs = useMemo(() => {
    const groups = []

    filteredLogs.forEach((log, idx) => {
      const st = deriveMonitorHealthStatus(log)
      const code = log.statusCode ?? ''
      const reason = log.reason ? String(log.reason).trim() : ''
      const signature = `${st}::${code}::${reason}`
      const numericRt =
        log.responseTime !== null && log.responseTime !== undefined && !Number.isNaN(Number(log.responseTime))
          ? Number(log.responseTime)
          : null

      const prev = groups[groups.length - 1]
      if (prev && prev.signature === signature) {
        prev.count += 1
        prev.earliestCreatedAt = log.createdAt || prev.earliestCreatedAt
        if (!prev.suggestion && log.suggestion) {
          prev.suggestion = log.suggestion
        }
        if (numericRt !== null) {
          prev.rtSum += numericRt
          prev.rtCount += 1
        }
      } else {
        groups.push({
          rowKey: `grp-${log.id ?? idx}-${groups.length}`,
          signature,
          status: st,
          statusCode: log.statusCode,
          reason: log.reason,
          suggestion: log.suggestion,
          count: 1,
          latestCreatedAt: log.createdAt,
          earliestCreatedAt: log.createdAt,
          rtSum: numericRt ?? 0,
          rtCount: numericRt !== null ? 1 : 0,
        })
      }
    })

    return groups.map((g) => ({
      ...g,
      avgResponseTime: g.rtCount > 0 ? Math.round(g.rtSum / g.rtCount) : null,
    }))
  }, [filteredLogs])

  const baseRows =
    viewMode === 'GROUPED'
      ? groupedLogs
      : filteredLogs.map((log, idx) => ({
          rowKey: log.id ?? idx,
          status: deriveMonitorHealthStatus(log),
          statusCode: log.statusCode,
          reason: log.reason,
          suggestion: log.suggestion,
          count: 1,
          latestCreatedAt: log.createdAt,
          earliestCreatedAt: log.createdAt,
          avgResponseTime: log.responseTime,
        }))

  const displayedRows = isWarRoom
    ? baseRows.filter((row) => {
        const rt = Number(row.avgResponseTime)
        return isFailureEntry(row) || (!Number.isNaN(rt) && rt > thresholdMs)
      })
    : baseRows

  const apiName =
    currentMonitoring?.apiName || resolvedApiMeta?.apiName || passedApi?.apiName || 'Monitored API'
  const apiUrl = currentMonitoring?.url || resolvedApiMeta?.url || passedApi?.url
  const apiMethod = currentMonitoring?.method || resolvedApiMeta?.method || passedApi?.method
  const apiCurrentStatus = resolvedApiMeta?.currentStatus
    ? getApiHealthStatus(resolvedApiMeta)
    : deriveMonitorHealthStatus(currentMonitoring)
  const targetApiMeta = resolvedApiMeta || passedApi || { Id: apiId, isActive: true }
  const isCurrentApiActive = isApiActive(targetApiMeta)
  const isTogglingStatus =
    togglingId !== null && String(togglingId) === String(getApiId(targetApiMeta) ?? apiId)
  const cellPy = isDevops ? 'py-1.5' : isCompact ? 'py-2.5' : 'py-4'
  const cardPad = mode === 'executive' ? 'p-6' : isDevops ? 'p-4' : 'p-5'

  return (
    <AppLayout
      title={apiName}
      subtitle={apiUrl || 'Live Monitoring Details & Health Logs'}
      actions={
        <>
          <BackButton fallbackTo="/user/apis" label="Back" />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isTogglingStatus}
              onClick={() => toggleStatus(targetApiMeta)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                isCurrentApiActive
                  ? 'border-amber-500/35 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                  : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
              }`}
            >
              {isCurrentApiActive ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              {isTogglingStatus
                ? 'Updating...'
                : isCurrentApiActive
                  ? 'Deactivate'
                  : 'Activate'}
            </button>

            <button
              type="button"
              onClick={fetchDetails}
              disabled={loading}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition disabled:opacity-60 ${accent.bg} ${accent.bgHover} ${accent.shadow}`}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh Live Status
            </button>
          </div>
        </>
      }
    >
      <div className="space-y-6">
        <FormAlert type="error" message={error} onDismiss={() => setError('')} />
        <FormAlert
          type="success"
          message={statusMessage}
          onDismiss={() => setStatusMessage('')}
        />

        {/* Live Current Monitoring Status Card */}
        <section className={`${cardSurfaceClass} rounded-xl ${cardPad}`}>
          <div className="dp-border flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div className="flex items-center gap-2.5">
              <Activity className={`h-4 w-4 ${accent.text}`} />
              <h2 className="text-sm font-semibold text-zinc-100">Current Monitoring Status</h2>
              {apiMethod && <MethodBadge method={apiMethod} />}
            </div>
            {!loading && <HealthBadge status={apiCurrentStatus} />}
          </div>

          {loading && !currentMonitoring ? (
            <div className="py-6 text-sm text-zinc-400">Fetching live status...</div>
          ) : !currentMonitoring ? (
            <div className="py-6 text-sm text-zinc-500">
              No current monitoring snapshot available yet.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="dp-surface-elevated rounded-lg border p-3.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Status
                </div>
                <div className="mt-1.5">
                  <HealthBadge status={apiCurrentStatus} />
                </div>
              </div>

              <div className="dp-surface-elevated rounded-lg border p-3.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  HTTP Status Code
                </div>
                <div className="mt-1 font-mono text-lg font-semibold text-zinc-100">
                  {currentMonitoring.statusCode ?? '—'}
                </div>
              </div>

              <div className="dp-surface-elevated rounded-lg border p-3.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Response Time
                </div>
                <div className="mt-1 font-mono text-lg font-semibold text-zinc-100">
                  {formatResponseTime(currentMonitoring.responseTime)}
                </div>
              </div>

              <div className="dp-surface-elevated rounded-lg border p-3.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Last Checked
                </div>
                <div className="mt-1.5 text-xs font-medium text-zinc-300">
                  {formatDateTime(currentMonitoring.createdAt || currentMonitoring.checkedAt)}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Dedicated Diagnostic Card */}
        {latestDiagnostic && (latestDiagnostic.reason || latestDiagnostic.suggestion) && (
          <section className={`${cardSurfaceClass} rounded-xl p-5`}>
            <div className="dp-border flex flex-wrap items-center justify-between gap-2 border-b pb-3.5">
              <div className="flex items-center gap-2">
                {latestDiagnostic.isHealthy ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-red-400" />
                )}
                <h2 className="text-sm font-semibold text-zinc-100">
                  {latestDiagnostic.isHealthy ? 'Health Check Summary' : 'Diagnostic Insight'} (
                  {latestDiagnostic.source})
                </h2>
                {latestDiagnostic.statusCode !== undefined &&
                  latestDiagnostic.statusCode !== null && (
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-xs ${
                        latestDiagnostic.isHealthy
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : 'border-red-500/30 bg-red-500/10 text-red-300'
                      }`}
                    >
                      HTTP {latestDiagnostic.statusCode}
                    </span>
                  )}
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-zinc-400">
                  {formatDateTime(latestDiagnostic.createdAt)}
                </span>
                {!latestDiagnostic.isHealthy && (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIncident({
                        apiId,
                        apiName,
                        url: apiUrl,
                        method: apiMethod,
                        status: latestDiagnostic.status,
                        statusCode: latestDiagnostic.statusCode,
                        responseTime: currentMonitoring?.responseTime,
                        createdAt: latestDiagnostic.createdAt,
                        reason: latestDiagnostic.reason,
                        suggestion: latestDiagnostic.suggestion,
                      })
                    }
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${accent.activeNav}`}
                  >
                    Open 3-Part Incident Drawer
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div
                className={`rounded-xl border p-4 ${
                  latestDiagnostic.isHealthy
                    ? 'border-emerald-500/20 bg-emerald-500/5'
                    : 'border-red-500/20 bg-red-500/5'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                    latestDiagnostic.isHealthy ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {latestDiagnostic.isHealthy ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5" />
                  )}
                  {latestDiagnostic.isHealthy ? 'Check Result' : 'Reason'}
                </div>
                <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-wrap break-words text-zinc-200">
                  {formatDiagnosticText(latestDiagnostic.reason) ||
                    'No diagnostic reason recorded.'}
                </p>
              </div>

              <div className="rounded-xl border border-amber-500/40 bg-amber-500/[0.07] p-4 shadow-[0_0_20px_-6px_rgba(245,158,11,0.25)]">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                  Suggestion
                </div>
                <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-wrap break-words text-slate-100">
                  {formatDiagnosticText(latestDiagnostic.suggestion) ||
                    'No remediation suggestion provided.'}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Smart Logs Section */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">Monitoring Logs</h2>
              <p className="text-xs text-zinc-400">
                {viewMode === 'GROUPED'
                  ? `Showing ${displayedRows.length} consecutive group(s) across ${filteredLogs.length} matching checks`
                  : `Showing ${filteredLogs.length} of ${logs.length} log entries`}
                . Click any row to expand Reason &amp; Suggestion.
              </p>
            </div>

            {/* View Switcher + Quick Filters */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Grouped View vs All Logs */}
              <div className="dp-surface inline-flex rounded-lg border p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('GROUPED')
                    setExpandedRowKey(null)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    viewMode === 'GROUPED'
                      ? `${accent.bg} text-white shadow-xs`
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Grouped View
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('ALL')
                    setExpandedRowKey(null)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    viewMode === 'ALL'
                      ? `${accent.bg} text-white shadow-xs`
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  All Logs
                </button>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search code, reason..."
                  className={`dp-surface w-full sm:w-44 rounded-lg border py-1.5 pr-3 pl-8 text-xs text-zinc-100 placeholder-zinc-500 focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
                />
              </div>

              <div className="dp-surface inline-flex rounded-lg border p-0.5">
                {TIME_RANGES.map((range) => (
                  <button
                    key={range.id}
                    type="button"
                    onClick={() => setTimeRange(range.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      timeRange === range.id
                        ? 'bg-slate-800 text-zinc-100'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>

              <div className="dp-surface inline-flex rounded-lg border p-0.5">
                {STATUS_FILTERS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      statusFilter === st
                        ? 'bg-slate-800 text-zinc-100'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {st === 'ALL' ? 'All' : st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Compact Error Summary Pill Bar */}
          {errorSummaryGroups.length > 0 && (
            <div className="dp-surface flex flex-wrap items-center gap-2 rounded-xl border px-3.5 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <AlertCircle className="h-3.5 w-3.5 text-red-400" />
                Error Summary:
              </span>
              {errorSummaryGroups.map((group) => {
                const active = selectedErrorKey === group.key
                return (
                  <button
                    key={group.key}
                    type="button"
                    onClick={() => setSelectedErrorKey(active ? null : group.key)}
                    title={group.reason}
                    className={`inline-flex max-w-xs items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition ${
                      active
                        ? 'border-red-500/50 bg-red-500/20 text-red-200'
                        : 'border-slate-700 bg-slate-950/70 text-zinc-300 hover:border-slate-600'
                    }`}
                  >
                    <span className="font-mono font-semibold text-red-400">
                      {group.statusCode}
                    </span>
                    <span className="truncate">{group.reason}</span>
                    <span className="rounded-full bg-slate-800 px-1.5 py-0.2 font-mono text-[10px] text-zinc-300">
                      {group.count}
                    </span>
                  </button>
                )
              })}
              {selectedErrorKey && (
                <button
                  type="button"
                  onClick={() => setSelectedErrorKey(null)}
                  className="ml-auto text-xs font-medium text-zinc-400 hover:text-zinc-200"
                >
                  Clear filter
                </button>
              )}
            </div>
          )}

          {/* Clean Expandable Logs Table */}
          <div className={`${cardSurfaceClass} overflow-hidden rounded-xl`}>
            {isWarRoom && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  <span>
                    Incident War-Room Active — Showing {displayedRows.length} failing or slow
                    log(s) (&gt; {thresholdMs}ms)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setWorkspaceMode('executive')}
                  className="rounded-md border border-red-400/30 bg-red-500/15 px-2.5 py-1 text-[11px] font-medium text-red-100 hover:bg-red-500/25"
                >
                  Show All Logs
                </button>
              </div>
            )}

            {loading && logs.length === 0 ? (
              <div className="p-8 text-center text-sm text-zinc-400">
                Loading monitoring logs...
              </div>
            ) : displayedRows.length === 0 ? (
              <div className="p-8 text-center text-sm text-zinc-400">
                No logs match the current filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className={`w-full border-collapse text-left ${isDevops ? 'font-mono text-xs' : 'text-sm'}`}>
                  <thead>
                    <tr className="dp-border border-b bg-slate-950/60 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Status Code</th>
                      <th className="px-4 py-3">Response Time</th>
                      {isDevops && <th className="px-4 py-3">Reason Preview</th>}
                      <th className="px-4 py-3">
                        {viewMode === 'GROUPED' ? 'Latest Check' : 'Created At'}
                      </th>
                      <th className="px-4 py-3 text-right">Diagnostics</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {displayedRows.map((row) => {
                      const isExpanded = expandedRowKey === row.rowKey
                      const hasNotes = Boolean(row.reason || row.suggestion)
                      const isGrouped = viewMode === 'GROUPED' && row.count > 1

                      return (
                        <Fragment key={row.rowKey}>
                          <tr
                            onClick={() =>
                              setExpandedRowKey((prev) =>
                                prev === row.rowKey ? null : row.rowKey
                              )
                            }
                            className={`cursor-pointer transition hover:bg-slate-800/40 ${
                              isExpanded ? 'bg-slate-800/30' : ''
                            }`}
                          >
                            <td className={`px-4 ${cellPy}`}>
                              <div className="flex flex-wrap items-center gap-2">
                                <HealthBadge status={row.status} />
                                {isGrouped && (
                                  <span className="inline-flex items-center rounded-md border border-slate-700 bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-200">
                                    × {row.count} checks
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className={`px-4 font-mono text-xs text-zinc-200 ${cellPy}`}>
                              {row.statusCode ?? '—'}
                            </td>
                            <td
                              className={`px-4 font-mono text-xs ${
                                row.avgResponseTime !== null &&
                                row.avgResponseTime !== undefined &&
                                Number(row.avgResponseTime) > thresholdMs
                                  ? 'font-semibold text-amber-400'
                                  : 'text-zinc-300'
                              } ${cellPy}`}
                            >
                              <span>{formatResponseTime(row.avgResponseTime)}</span>
                              {isGrouped && row.avgResponseTime !== null && (
                                <span className="ml-1 text-[10px] text-zinc-500">avg</span>
                              )}
                            </td>
                            {isDevops && (
                              <td className={`max-w-xs truncate px-4 text-xs text-zinc-400 ${cellPy}`}>
                                {formatDiagnosticText(row.reason) || 'OK'}
                              </td>
                            )}
                            <td className={`px-4 font-mono text-xs text-zinc-400 ${cellPy}`}>
                              <div>{formatDateTime(row.latestCreatedAt)}</div>
                              {isGrouped &&
                                row.earliestCreatedAt &&
                                row.earliestCreatedAt !== row.latestCreatedAt && (
                                  <div className="mt-0.5 text-[11px] text-zinc-500">
                                    since {formatDateTime(row.earliestCreatedAt)}
                                  </div>
                                )}
                            </td>
                            <td className={`px-4 text-right ${cellPy}`}>
                              <div className="inline-flex items-center gap-3">
                                {isFailureEntry(row) && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setActiveIncident({
                                        apiId,
                                        apiName,
                                        url: apiUrl,
                                        method: apiMethod,
                                        status: row.status,
                                        statusCode: row.statusCode,
                                        responseTime: row.avgResponseTime,
                                        createdAt: row.latestCreatedAt,
                                        reason: row.reason,
                                        suggestion: row.suggestion,
                                      })
                                    }}
                                    className="rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
                                  >
                                    Incident
                                  </button>
                                )}
                                <span
                                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                                    hasNotes ? accent.text : 'text-zinc-500'
                                  }`}
                                >
                                  {hasNotes
                                    ? isExpanded
                                      ? 'Hide Details'
                                      : 'Reason & Suggestion'
                                    : isExpanded
                                      ? 'Collapse'
                                      : 'Details'}
                                  {isExpanded ? (
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  ) : (
                                    <ChevronRight className="h-3.5 w-3.5" />
                                  )}
                                </span>
                              </div>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-slate-950/60">
                              <td colSpan={isDevops ? 6 : 5} className="px-4 py-4">
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                  <div className="dp-surface rounded-lg border p-4">
                                    <div
                                      className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                                        isFailureEntry(row) ? 'text-red-400' : 'text-emerald-400'
                                      }`}
                                    >
                                      {isFailureEntry(row) ? (
                                        <AlertCircle className="h-3.5 w-3.5" />
                                      ) : (
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                      )}
                                      {isFailureEntry(row) ? 'Reason' : 'Check Result'}
                                    </div>
                                    <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-wrap break-words text-zinc-200">
                                      {formatDiagnosticText(row.reason) ||
                                        'No diagnostic reason recorded for this check.'}
                                    </p>
                                  </div>

                                  <div className="dp-surface rounded-lg border p-4">
                                    <div
                                      className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                                        isFailureEntry(row) ? 'text-amber-400' : 'text-zinc-400'
                                      }`}
                                    >
                                      <Lightbulb className="h-3.5 w-3.5" />
                                      Suggestion
                                    </div>
                                    <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-wrap break-words text-zinc-200">
                                      {formatDiagnosticText(row.suggestion) ||
                                        'No remediation suggestion provided.'}
                                    </p>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>

      <IncidentDrawer
        incident={activeIncident}
        showLogsLink={false}
        onClose={() => setActiveIncident(null)}
      />
    </AppLayout>
  )
}
