import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Globe,
  PauseCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import ApiFormModal from '../components/ApiFormModal'
import AppLayout from '../components/AppLayout'
import FormAlert from '../components/FormAlert'
import IncidentDrawer from '../components/IncidentDrawer'
import MonitoredApisTable from '../components/MonitoredApisTable'
import MonitoringInsightsPanel from '../components/MonitoringInsightsPanel'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { useApiStatusToggle } from '../hooks/useApiStatusToggle'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import { unwrapPayload } from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'
import { fetchAggregatedMonitoringData } from '../utils/monitoringData'

const STAT_CARD_META = [
  {
    key: 'totalApis',
    label: 'Total APIs',
    icon: Globe,
    color: 'text-zinc-200',
    iconBox: 'border-zinc-700 bg-zinc-800/80 text-zinc-300',
  },
  {
    key: 'activeApis',
    label: 'Active APIs',
    icon: Activity,
    color: 'text-sky-300',
    iconBox: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
  },
  {
    key: 'inActiveApis',
    label: 'Inactive APIs',
    icon: PauseCircle,
    color: 'text-zinc-400',
    iconBox: 'border-zinc-700 bg-zinc-800/60 text-zinc-400',
  },
  {
    key: 'upApis',
    label: 'Up APIs',
    icon: CheckCircle2,
    color: 'text-emerald-300',
    iconBox: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  },
  {
    key: 'downApis',
    label: 'Down APIs',
    icon: XCircle,
    color: 'text-red-300',
    iconBox: 'border-red-500/30 bg-red-500/10 text-red-400',
  },
  {
    key: 'totalAlerts',
    label: 'Total Alerts',
    icon: Bell,
    color: 'text-amber-300',
    iconBox: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  },
  {
    key: 'openAlerts',
    label: 'Open Alerts',
    icon: AlertTriangle,
    color: 'text-red-300',
    iconBox: 'border-red-500/30 bg-red-500/10 text-red-400',
  },
  {
    key: 'resolvedAlerts',
    label: 'Resolved Alerts',
    icon: ShieldCheck,
    color: 'text-emerald-300',
    iconBox: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  },
]

export default function UserDashboard() {
  const { preferences, accent, isCompact, cardSurfaceClass, openCustomizer, setWorkspaceMode } =
    useUiPreferences()
  const mode = preferences.workspaceMode || 'executive'
  const cardPad = mode === 'executive' ? 'p-6' : mode === 'devops' ? 'p-3.5' : isCompact ? 'p-4' : 'p-5'

  const [stats, setStats] = useState(null)
  const [apis, setApis] = useState([])
  const [recentLogs, setRecentLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [activeIncident, setActiveIncident] = useState(null)

  const fetchDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    const [dashRes, monitoringRes] = await Promise.allSettled([
      api.get('/checklog/user/dashboard'),
      fetchAggregatedMonitoringData(),
    ])

    if (dashRes.status === 'fulfilled') {
      const payload = unwrapPayload(dashRes.value)
      setStats(payload && typeof payload === 'object' ? payload : {})
    } else {
      setError(extractErrorMessage(dashRes.reason, 'Failed to load dashboard statistics.'))
    }

    if (monitoringRes.status === 'fulfilled') {
      setApis(monitoringRes.value.apis)
      setRecentLogs(monitoringRes.value.logs)
    } else if (dashRes.status === 'fulfilled') {
      setError((prev) =>
        prev || extractErrorMessage(monitoringRes.reason, 'Failed to load monitored APIs.')
      )
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  useAutoRefresh(fetchDashboard)

  const { togglingId, toggleStatus } = useApiStatusToggle({
    onSuccess: async (msg) => {
      setError('')
      setSuccessMsg(msg)
      await fetchDashboard()
    },
    onError: (msg) => {
      setSuccessMsg('')
      setError(msg)
    },
  })

  const visibleCards = STAT_CARD_META.filter(
    (card) => preferences.visibleStatCards[card.key] !== false
  )

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Overview of your monitored endpoints and alert state"
      actions={
        <>
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
            <span>Live monitoring status active</span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={fetchDashboard}
              disabled={loading}
              className="dp-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-white shadow-sm transition ${accent.bg} ${accent.bgHover} ${accent.shadow}`}
            >
              <Plus className="h-3.5 w-3.5" />
              Add New API
            </button>
          </div>
        </>
      }
    >
      <div className="space-y-6">
        <FormAlert type="error" message={error} onDismiss={() => setError('')} />
        <FormAlert type="success" message={successMsg} onDismiss={() => setSuccessMsg('')} />

        {mode === 'warroom' && (stats?.downApis > 0 || stats?.openAlerts > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-200">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <span>
                Incident War-Room Active — {stats?.downApis ?? 0} down API(s) and{' '}
                {stats?.openAlerts ?? 0} open alert(s) require attention.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setWorkspaceMode('executive')}
              className="rounded-md border border-red-400/30 bg-red-500/15 px-2.5 py-1 text-[11px] font-medium text-red-100 hover:bg-red-500/25"
            >
              Exit War-Room
            </button>
          </div>
        )}

        {/* Stat Cards Grid */}
        {visibleCards.length === 0 ? (
          <div className="dp-border rounded-2xl border border-dashed bg-zinc-900/30 p-8 text-center">
            <p className="text-sm text-zinc-400">All dashboard stat cards are currently hidden.</p>
            <button
              type="button"
              onClick={openCustomizer}
              className={`mt-3 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-white ${accent.bg} ${accent.bgHover}`}
            >
              Open UI Customizer
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {visibleCards.map((card) => {
              const Icon = card.icon
              const rawValue = stats?.[card.key]
              const displayValue =
                loading && !stats
                  ? '...'
                  : rawValue !== undefined && rawValue !== null
                    ? rawValue
                    : 0

              return (
                <div
                  key={card.key}
                  className={`${cardSurfaceClass} rounded-xl ${cardPad}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-400">{card.label}</span>
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border ${card.iconBox}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <div className={`mt-3 font-mono text-2xl font-semibold tracking-tight ${card.color}`}>
                    {displayValue}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Modular Telemetry Widgets + Live Endpoint Logs */}
        <MonitoringInsightsPanel
          stats={stats}
          apis={apis}
          recentLogs={recentLogs}
          onInspectIncident={setActiveIncident}
        />

        {/* Quick Monitored APIs Table */}
        <section className={`${cardSurfaceClass} overflow-hidden rounded-xl`}>
          <div className="dp-border flex items-center justify-between border-b px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Globe className={`h-4 w-4 ${accent.text}`} />
              <h2 className="text-sm font-semibold text-zinc-100">Monitored APIs</h2>
              <span className="rounded-md bg-zinc-800 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                {apis.length}
              </span>
            </div>
            <Link
              to="/user/apis"
              className={`inline-flex items-center gap-1 text-xs font-medium transition ${accent.text} ${accent.textHover}`}
            >
              Manage all APIs
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading && apis.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-400">Loading monitored APIs...</div>
          ) : apis.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-zinc-300">No monitored APIs yet</p>
              <p className="mt-1 text-xs text-zinc-500">
                Add your first API endpoint to start tracking uptime and response logs.
              </p>
              <button
                type="button"
                onClick={() => setIsAddOpen(true)}
                className={`mt-3 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-white ${accent.bg} ${accent.bgHover}`}
              >
                <Plus className="h-3.5 w-3.5" />
                Add New API
              </button>
            </div>
          ) : (
            <MonitoredApisTable
              apis={apis}
              togglingId={togglingId}
              onToggleStatus={toggleStatus}
              showInspectText
            />
          )}
        </section>

        {/* Quick Navigation Summary Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link
            to="/user/apis"
            className={`${cardSurfaceClass} group flex items-center justify-between rounded-xl p-5`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Globe className={`h-4 w-4 ${accent.text}`} />
                <h2 className="text-sm font-semibold text-zinc-100">Monitoring APIs</h2>
              </div>
              <p className="text-xs text-zinc-400">
                Add, edit, toggle active checks, and inspect detailed logs for each endpoint.
              </p>
              {stats && (
                <p className="pt-1 text-xs text-zinc-300">
                  <span className="font-mono font-semibold text-emerald-400">
                    {stats.upApis ?? 0}
                  </span>{' '}
                  up
                  {' · '}
                  <span className="font-mono font-semibold text-red-400">
                    {stats.downApis ?? 0}
                  </span>{' '}
                  down
                  {' · '}
                  <span className="font-mono font-semibold text-zinc-200">
                    {stats.activeApis ?? 0}
                  </span>{' '}
                  active
                </p>
              )}
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-zinc-200" />
          </Link>

          <Link
            to="/user/alerts"
            className={`${cardSurfaceClass} group flex items-center justify-between rounded-xl p-5`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-zinc-100">Open Alerts</h2>
              </div>
              <p className="text-xs text-zinc-400">
                Review active downtime incidents and resolved alert history across your APIs.
              </p>
              {stats && (
                <p className="pt-1 text-xs text-zinc-300">
                  <span className="font-mono font-semibold text-red-400">
                    {stats.openAlerts ?? 0}
                  </span>{' '}
                  open
                  {' · '}
                  <span className="font-mono font-semibold text-emerald-400">
                    {stats.resolvedAlerts ?? 0}
                  </span>{' '}
                  resolved
                </p>
              )}
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-zinc-200" />
          </Link>
        </div>
      </div>

      <ApiFormModal
        isOpen={isAddOpen}
        mode="add"
        onClose={() => setIsAddOpen(false)}
        onSuccess={(msg) => {
          setSuccessMsg(msg)
          fetchDashboard()
        }}
      />

      <IncidentDrawer
        incident={activeIncident}
        onClose={() => setActiveIncident(null)}
      />
    </AppLayout>
  )
}
