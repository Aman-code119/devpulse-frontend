import { ArrowUpRight, FlaskConical, RefreshCw, Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../api/axios'
import AppLayout from '../components/AppLayout'
import BackButton from '../components/BackButton'
import FormAlert from '../components/FormAlert'
import { HealthBadge, MethodBadge } from '../components/StatusBadge'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import {
  findArrayInPayload,
  formatDateTime,
  formatResponseTime,
  normalizeStatus,
  unwrapPayload,
} from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'

const STATUS_FILTERS = ['ALL', 'UP', 'DOWN']

export default function AdminTrialsPage() {
  const { accent, isCompact, cardSurfaceClass } = useUiPreferences()

  const [trials, setTrials] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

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
      const st = normalizeStatus(t.status)
      if (statusFilter !== 'ALL' && st !== statusFilter) return false

      if (q) {
        const ip = t.ipAddress || t.ip || t.clientIp
        const url = t.testedUrl || t.url
        const haystack = [ip, url, t.method, t.statusCode, t.reason]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [trials, searchQuery, statusFilter])

  const cellPy = isCompact ? 'py-2.5' : 'py-3.5'

  return (
    <AppLayout
      title="Trial Activity"
      subtitle="Public instant-check requests executed from the Free Trial widget"
      actions={
        <>
          <div className="flex flex-wrap items-center gap-2.5">
            <BackButton fallbackTo="/admin/dashboard" />
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search IP, URL, reason..."
                className={`dp-surface w-full sm:w-64 rounded-lg border py-1.5 pr-3 pl-9 text-xs text-zinc-100 placeholder-zinc-500 focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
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
                      ? 'bg-slate-800 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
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
            className="dp-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-slate-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <FormAlert type="error" message={error} onDismiss={() => setError('')} />

        <div className={`${cardSurfaceClass} overflow-hidden rounded-xl`}>
          {loading && trials.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-400">Loading trial activity...</div>
          ) : filteredTrials.length === 0 ? (
            <div className="p-10 text-center">
              <FlaskConical className="mx-auto h-8 w-8 text-zinc-600" />
              <p className="mt-3 text-sm font-medium text-zinc-300">No trial activity found</p>
              <p className="mt-1 text-xs text-zinc-500">
                Public trial checks will appear here once visitors run instant endpoint checks.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="dp-border border-b bg-slate-950/60 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="px-4 py-3">IP Address</th>
                    <th className="px-4 py-3">Tested URL</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Response Time</th>
                    <th className="px-4 py-3">Reason</th>
                    <th className="px-4 py-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredTrials.map((trial, idx) => {
                    const ipAddress = trial.ipAddress || trial.ip || trial.clientIp || '—'
                    const testedUrl = trial.testedUrl || trial.url || ''
                    const timestamp = trial.createdAt || trial.timestamp || trial.checkedAt

                    return (
                      <tr key={trial.Id ?? trial.id ?? idx} className="hover:bg-slate-800/30">
                        <td className={`px-4 font-mono text-xs text-zinc-200 ${cellPy}`}>
                          {ipAddress}
                        </td>
                        <td className={`max-w-xs px-4 ${cellPy}`}>
                          {testedUrl ? (
                            <a
                              href={testedUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={testedUrl}
                              className={`inline-flex max-w-full items-center gap-1 font-mono text-xs text-zinc-300 transition hover:underline ${accent.textHover}`}
                            >
                              <span className="truncate">{testedUrl}</span>
                              <ArrowUpRight className="h-3 w-3 shrink-0 opacity-70" />
                            </a>
                          ) : (
                            <span className="font-mono text-xs text-zinc-500">—</span>
                          )}
                        </td>
                        <td className={`px-4 ${cellPy}`}>
                          <MethodBadge method={trial.method} />
                        </td>
                        <td className={`px-4 ${cellPy}`}>
                          <HealthBadge status={trial.status} />
                        </td>
                        <td className={`px-4 font-mono text-xs text-zinc-200 ${cellPy}`}>
                          {trial.statusCode ?? '—'}
                        </td>
                        <td className={`px-4 font-mono text-xs text-zinc-300 ${cellPy}`}>
                          {formatResponseTime(trial.responseTime)}
                        </td>
                        <td className={`max-w-xs px-4 text-xs text-zinc-300 ${cellPy}`}>
                          <p className="line-clamp-2" title={trial.reason || ''}>
                            {trial.reason || '—'}
                          </p>
                        </td>
                        <td className={`px-4 text-xs text-zinc-400 whitespace-nowrap ${cellPy}`}>
                          {formatDateTime(timestamp)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
