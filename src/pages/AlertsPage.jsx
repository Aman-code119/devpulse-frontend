import { Bell, CheckCircle2, Mail, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import api from '../api/axios'
import AppLayout from '../components/AppLayout'
import BackButton from '../components/BackButton'
import FormAlert from '../components/FormAlert'
import { HealthBadge } from '../components/StatusBadge'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import { findArrayInPayload, formatDateTime, unwrapPayload } from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'

const ALERT_TABS = [
  { id: 'OPEN', label: 'OPEN' },
  { id: 'RESOLVED', label: 'RESOLVED' },
]

function isNotFoundMessage(message = '') {
  return /not\s*found|no\s+.*alerts?|no\s+.*found|empty/i.test(String(message))
}

export default function AlertsPage() {
  const { accent, isCompact, cardSurfaceClass } = useUiPreferences()

  const [activeTab, setActiveTab] = useState('OPEN')
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAlerts = useCallback(async (statusTab) => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get(`/checklog/user/getAlerts/${statusTab}`, {
        params: { status: statusTab },
      })
      const raw = response.data
      const payload = unwrapPayload(response)

      if (Array.isArray(payload)) {
        setAlerts(payload)
      } else if (payload && typeof payload === 'object') {
        setAlerts(findArrayInPayload(payload, ['alerts', 'items', 'data']))
      } else if (
        (raw && (raw.sucess === false || raw.success === false)) ||
        isNotFoundMessage(raw?.message || payload)
      ) {
        setAlerts([])
      } else {
        setAlerts([])
      }
    } catch (err) {
      const statusCode = err?.response?.status
      const errMsg = extractErrorMessage(err, '')

      // Treat 404 or "not found" style messages as a clean empty state
      if (statusCode === 404 || statusCode === 204 || isNotFoundMessage(errMsg)) {
        setAlerts([])
        setError('')
      } else {
        setError(errMsg || 'Failed to load alerts.')
        setAlerts([])
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAlerts(activeTab)
  }, [activeTab, fetchAlerts])

  useAutoRefresh(() => fetchAlerts(activeTab))

  const cellPy = isCompact ? 'py-2.5' : 'py-3.5'

  return (
    <AppLayout
      title="Alerts"
      subtitle="Monitor active downtime incidents and resolved notifications"
      actions={
        <>
          <div className="flex flex-wrap items-center gap-2.5">
            <BackButton />
            <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900 p-1">
              {ALERT_TABS.map((tab) => {
                const selected = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? `${accent.bg} text-white shadow-xs`
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchAlerts(activeTab)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Info Banner */}
        <div className="flex items-center gap-3 rounded-xl border border-blue-500/25 bg-blue-500/8 px-4 py-3 text-xs text-blue-200">
          <Mail className="h-4 w-4 shrink-0 text-blue-400" />
          <span>
            <strong className="font-semibold text-blue-100">Automated Email Alerts Active</strong> —
            Downtime notifications are automatically sent to your registered email.
          </span>
        </div>

        <FormAlert type="error" message={error} onDismiss={() => setError('')} />

        {/* Alerts Table */}
        <div className={`${cardSurfaceClass} overflow-hidden rounded-xl`}>
          {loading ? (
            <div className="p-10 text-center text-sm text-zinc-400">
              Loading {activeTab} alerts...
            </div>
          ) : alerts.length === 0 ? (
            <div className="p-10 text-center">
              {activeTab === 'OPEN' ? (
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500/70" />
              ) : (
                <Bell className="mx-auto h-8 w-8 text-zinc-600" />
              )}
              <p className="mt-3 text-sm font-medium text-zinc-200">
                {activeTab === 'OPEN' ? 'No open alerts found' : 'No resolved alerts found'}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {activeTab === 'OPEN'
                  ? 'All monitored endpoints are currently clear of open incidents.'
                  : 'Resolved alert records will appear here once incidents recover.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-950/60 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">API</th>
                    <th className="px-4 py-3">Details / Reason</th>
                    <th className="px-4 py-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {alerts.map((alert, idx) => {
                    const apiLabel =
                      alert.apiName ||
                      alert.api?.apiName ||
                      'Monitored API'
                    const apiUrl = alert.url || alert.api?.url
                    const detailsText =
                      alert.message || alert.reason || alert.description || '—'
                    const timestamp =
                      alert.resolvedAt || alert.updatedAt || alert.createdAt || alert.triggeredAt

                    return (
                      <tr key={alert.id ?? idx} className="transition hover:bg-zinc-800/30">
                        <td className={`px-4 ${cellPy}`}>
                          <HealthBadge status={alert.status || activeTab} />
                        </td>
                        <td className={`px-4 ${cellPy}`}>
                          <span className="font-medium text-zinc-100">{apiLabel}</span>
                          {apiUrl && (
                            <div className="mt-0.5 max-w-xs truncate font-mono text-[11px] text-zinc-500">
                              {apiUrl}
                            </div>
                          )}
                        </td>
                        <td className={`max-w-md px-4 text-xs text-zinc-300 ${cellPy}`}>
                          <p className="line-clamp-2">{detailsText}</p>
                        </td>
                        <td className={`px-4 text-xs text-zinc-400 ${cellPy}`}>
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
