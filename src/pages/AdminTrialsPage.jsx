import {
  AlertCircle,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Clock,
  FlaskConical,
  Lightbulb,
  RefreshCw,
  Search,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../api/axios'
import AppLayout from '../components/AppLayout'
import BackButton from '../components/BackButton'
import FormAlert from '../components/FormAlert'
import { HealthBadge, MethodBadge } from '../components/StatusBadge'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import {
  deriveMonitorHealthStatus,
  findArrayInPayload,
  formatDateTime,
  formatDiagnosticText,
  formatResponseTime,
  normalizeStatus,
  unwrapPayload,
} from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'

const STATUS_FILTERS = ['ALL', 'UP', 'DOWN']

export default function AdminTrialsPage() {
  const { accent, cardSurfaceClass } = useUiPreferences()

  const [trials, setTrials] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [expandedRowKey, setExpandedRowKey] = useState(null)

  const fetchTrials = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/checklog/admin/trials')
      const payload = unwrapPayload(response)
      const list = Array.isArray(payload)
        ? payload
        : findArrayInPayload(payload, ['trials', 'trialLogs', 'logs', 'items', 'data'])
      setTrials(list)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load trial activity logs.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTrials()
  }, [fetchTrials])

  useAutoRefresh(fetchTrials)

  const filteredTrials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return trials.filter((t) => {
      const st = deriveMonitorHealthStatus(t)
      if (statusFilter !== 'ALL' && st !== statusFilter) return false

      if (q) {
        const ip = t.ipAddress || t.ip || t.clientIp
        const url = t.testedUrl || t.url
        const haystack = [ip, url, t.method, t.statusCode, t.reason, t.suggestion]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [trials, searchQuery, statusFilter])

  return (
    <AppLayout
      title="Trial Activity"
      subtitle="Public instant-check telemetry across visitors"
      actions={
        <>
          <div className="flex flex-wrap items-center gap-2.5">
            <BackButton fallbackTo="/admin/dashboard" />
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search IP, URL, reason, suggestion..."
                className={`dp-surface w-full rounded-lg border py-1.5 pr-3 pl-9 text-xs text-slate-100 placeholder:text-slate-400 focus:ring-2 focus:outline-none sm:w-72 ${accent.focusBorder} ${accent.focusRing}`}
              />
            </div>

            <div className="dp-surface inline-flex rounded-lg border p-0.5">
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    statusFilter === st
                      ? 'bg-slate-800 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {st === 'ALL' ? 'All' : st}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={fetchTrials}
            disabled={loading}
            className="dp-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <FormAlert type="error" message={error} onDismiss={() => setError('')} />

        {loading && trials.length === 0 ? (
          <div className={`${cardSurfaceClass} rounded-xl p-10 text-center text-sm text-zinc-400`}>
            Loading trial activity...
          </div>
        ) : filteredTrials.length === 0 ? (
          <div className={`${cardSurfaceClass} rounded-xl p-10 text-center`}>
            <FlaskConical className="mx-auto h-8 w-8 text-zinc-600" />
            <p className="mt-3 text-sm font-medium text-zinc-300">No trial activity found</p>
            <p className="mt-1 text-xs text-zinc-500">
              Public trial checks will appear here once visitors run instant endpoint checks.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTrials.map((trial, idx) => {
              const rowKey = trial.Id ?? trial.id ?? idx
              const isExpanded = expandedRowKey === rowKey
              const ipAddress = trial.ipAddress || trial.ip || trial.clientIp || '—'
              const testedUrl = trial.testedUrl || trial.url || ''
              const timestamp = trial.createdAt || trial.timestamp || trial.checkedAt
              const statusVal = normalizeStatus(trial.status) || deriveMonitorHealthStatus(trial)
              const isNetworkErr =
                trial.statusCode !== null &&
                trial.statusCode !== undefined &&
                Number(trial.statusCode) === 0
              const reasonText = formatDiagnosticText(trial.reason)
              const suggestionText = formatDiagnosticText(trial.suggestion)

              return (
                <div
                  key={rowKey}
                  className={`${cardSurfaceClass} overflow-hidden rounded-xl transition hover:border-slate-600/80`}
                >
                  {/* Default Collapsed Single-Row Card View (No Reason/Suggestion Clutter) */}
                  <button
                    type="button"
                    onClick={() => setExpandedRowKey(isExpanded ? null : rowKey)}
                    aria-expanded={isExpanded}
                    className="flex w-full flex-col gap-3 px-4 py-3.5 text-left transition hover:bg-slate-800/30 lg:flex-row lg:items-center lg:justify-between lg:gap-4"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <HealthBadge status={statusVal} />
                      <MethodBadge method={trial.method} />
                      {isNetworkErr ? (
                        <span className="shrink-0 rounded-full border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-300">
                          NET ERR
                        </span>
                      ) : (
                        <span className="shrink-0 rounded border border-slate-700/80 bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-200">
                          HTTP {trial.statusCode ?? '—'}
                        </span>
                      )}

                      <span
                        title={testedUrl || 'No URL'}
                        className="min-w-0 flex-1 truncate font-mono text-xs text-slate-200"
                      >
                        {testedUrl || '—'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs lg:shrink-0 lg:justify-end">
                      <span className="inline-flex items-center gap-1 font-mono text-slate-300">
                        <Clock className="h-3 w-3 text-cyan-400" />
                        {formatResponseTime(trial.responseTime)}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">IP {ipAddress}</span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {formatDateTime(timestamp)}
                      </span>
                      <span
                        aria-label="Expand details"
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900/90 px-2 py-1 text-[11px] font-medium text-slate-300"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </span>
                    </div>
                  </button>

                  {/* Click-to-Expand Drawer Inside Card */}
                  {isExpanded && (
                    <div className="space-y-3.5 border-t border-slate-800/90 bg-slate-950/65 p-4">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Tested URL
                        </div>
                        {testedUrl ? (
                          <a
                            href={testedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs break-all text-cyan-300 hover:underline"
                          >
                            <span>{testedUrl}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        ) : (
                          <p className="mt-1 font-mono text-xs text-slate-500">—</p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-slate-700/80 bg-slate-950/80 p-3.5">
                          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-200">
                            <AlertCircle className="h-3.5 w-3.5 text-cyan-400" />
                            Reason
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap break-words text-slate-100">
                            {reasonText || 'No diagnostic reason recorded.'}
                          </p>
                        </div>

                        <div className="rounded-xl border border-amber-500/40 bg-amber-500/[0.07] p-3.5 shadow-[0_0_20px_-6px_rgba(245,158,11,0.25)]">
                          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
                            <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                            Suggestion
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap break-words text-slate-100">
                            {suggestionText || 'No remediation suggestion recorded.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
