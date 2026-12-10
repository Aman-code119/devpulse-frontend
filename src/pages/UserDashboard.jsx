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
import DashboardStatGrid from '../components/DashboardStatGrid'
import FormAlert from '../components/FormAlert'
import IncidentDrawer from '../components/IncidentDrawer'
import MonitoringInsightsPanel from '../components/MonitoringInsightsPanel'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import { unwrapPayload } from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'
import { fetchAggregatedMonitoringData } from '../utils/monitoringData'

const STAT_CARD_META = [
  {
    key: 'totalApis',
    label: 'Total APIs',
    icon: Globe,
    color: 'text-cyan-400',
    iconBox: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    cardBorder: 'border-cyan-500/30 hover:border-cyan-400/60',
    hoverGlow: 'hover:shadow-[0_10px_28px_-12px_rgba(34,211,238,0.35)]',
  },
  {
    key: 'activeApis',
    label: 'Active APIs',
    icon: Activity,
    color: 'text-teal-400',
    iconBox: 'bg-teal-500/15 text-teal-400 border-teal-500/30',
    cardBorder: 'border-teal-500/30 hover:border-teal-400/60',
    hoverGlow: 'hover:shadow-[0_10px_28px_-12px_rgba(45,212,191,0.35)]',
  },
  {
    key: 'inActiveApis',
    label: 'Inactive APIs',
    icon: PauseCircle,
    color: 'text-slate-300',
    iconBox: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    cardBorder: 'border-slate-500/30 hover:border-slate-400/60',
    hoverGlow: 'hover:shadow-[0_10px_28px_-12px_rgba(148,163,184,0.25)]',
  },
  {
    key: 'upApis',
    label: 'Up APIs',
    icon: CheckCircle2,
    color: 'text-emerald-400',
    iconBox: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    cardBorder: 'border-emerald-500/30 hover:border-emerald-400/60',
    hoverGlow: 'hover:shadow-[0_10px_28px_-12px_rgba(52,211,153,0.35)]',
  },
  {
    key: 'downApis',
    label: 'Down APIs',
    icon: XCircle,
    color: 'text-rose-400',
    iconBox: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    cardBorder: 'border-rose-500/30 hover:border-rose-400/60',
    hoverGlow: 'hover:shadow-[0_10px_28px_-12px_rgba(251,113,133,0.35)]',
  },
  {
    key: 'totalAlerts',
    label: 'Total Alerts',
    icon: Bell,
    color: 'text-yellow-400',
    iconBox: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    cardBorder: 'border-yellow-500/30 hover:border-yellow-400/60',
    hoverGlow: 'hover:shadow-[0_10px_28px_-12px_rgba(250,204,21,0.35)]',
  },
  {
    key: 'openAlerts',
    label: 'Open Alerts',
    icon: AlertTriangle,
    color: 'text-orange-400',
    iconBox: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    cardBorder: 'border-orange-500/30 hover:border-orange-400/60',
    hoverGlow: 'hover:shadow-[0_10px_28px_-12px_rgba(251,146,60,0.35)]',
  },
  {
    key: 'resolvedAlerts',
    label: 'Resolved Alerts',
    icon: ShieldCheck,
    color: 'text-lime-400',
    iconBox: 'bg-lime-500/15 text-lime-400 border-lime-500/30',
    cardBorder: 'border-lime-500/30 hover:border-lime-400/60',
    hoverGlow: 'hover:shadow-[0_10px_28px_-12px_rgba(163,230,53,0.35)]',
  },
]

export default function UserDashboard() {
  const { accent, cardSurfaceClass } = useUiPreferences()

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

  return (
    <AppLayout
      title="Dashboard"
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

        {/* Symmetrical 4 + 4 Stat Cards Grid */}
        <DashboardStatGrid
          cards={STAT_CARD_META.map((card) => ({
            ...card,
            value: stats ? (stats[card.key] ?? 0) : null,
          }))}
          loading={loading}
          cardSurfaceClass={cardSurfaceClass}
          gridClass="grid grid-cols-2 lg:grid-cols-4 gap-3.5"
        />

        {/* Modular Telemetry Analytics + Live Endpoint Logs */}
        <MonitoringInsightsPanel
          stats={stats}
          apis={apis}
          recentLogs={recentLogs}
          onInspectIncident={setActiveIncident}
        />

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
                  <span className="font-mono font-semibold text-rose-400">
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
                  <span className="font-mono font-semibold text-orange-400">
                    {stats.openAlerts ?? 0}
                  </span>{' '}
                  open
                  {' · '}
                  <span className="font-mono font-semibold text-lime-400">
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
