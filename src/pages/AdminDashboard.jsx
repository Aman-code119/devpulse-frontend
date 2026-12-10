import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  FlaskConical,
  Globe,
  PauseCircle,
  RefreshCw,
  Shield,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import AppLayout from '../components/AppLayout'
import DashboardStatGrid from '../components/DashboardStatGrid'
import FormAlert from '../components/FormAlert'
import MonitoringInsightsPanel from '../components/MonitoringInsightsPanel'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import { unwrapPayload } from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'
import { fetchAggregatedMonitoringData } from '../utils/monitoringData'

const ADMIN_STAT_CARDS = [
  {
    key: 'totalUsers',
    label: 'Total Users',
    icon: Users,
    color: 'text-indigo-400',
    iconBox: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    cardBorder: 'border-indigo-500/30 hover:border-indigo-400/60',
    hoverGlow: 'hover:shadow-[0_10px_28px_-12px_rgba(99,102,241,0.35)]',
  },
  {
    key: 'adminCount',
    label: 'Admins',
    icon: Shield,
    color: 'text-purple-400',
    iconBox: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    cardBorder: 'border-purple-500/30 hover:border-purple-400/60',
    hoverGlow: 'hover:shadow-[0_10px_28px_-12px_rgba(168,85,247,0.35)]',
  },
  {
    key: 'userCount',
    label: 'Regular Users',
    icon: UserCheck,
    color: 'text-sky-400',
    iconBox: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    cardBorder: 'border-sky-500/30 hover:border-sky-400/60',
    hoverGlow: 'hover:shadow-[0_10px_28px_-12px_rgba(56,189,248,0.35)]',
  },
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
    key: 'inactiveApis',
    fallbackKey: 'inActiveApis',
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

export default function AdminDashboard() {
  const { cardSurfaceClass } = useUiPreferences()

  const [stats, setStats] = useState(null)
  const [apis, setApis] = useState([])
  const [recentLogs, setRecentLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAdminDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    const [dashRes, monitoringRes] = await Promise.allSettled([
      api.get('/checklog/admin/dashboard'),
      fetchAggregatedMonitoringData(),
    ])

    if (dashRes.status === 'fulfilled') {
      const payload = unwrapPayload(dashRes.value)
      setStats(payload && typeof payload === 'object' ? payload : {})
    } else {
      setError(extractErrorMessage(dashRes.reason, 'Failed to load admin dashboard stats.'))
    }

    if (monitoringRes.status === 'fulfilled') {
      setApis(monitoringRes.value.apis)
      setRecentLogs(monitoringRes.value.logs)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    fetchAdminDashboard()
  }, [fetchAdminDashboard])

  useAutoRefresh(fetchAdminDashboard)

  const statCards = useMemo(() => {
    if (!stats || typeof stats !== 'object') return []
    return ADMIN_STAT_CARDS.map((card) => {
      const val =
        stats[card.key] !== undefined
          ? stats[card.key]
          : card.fallbackKey
            ? stats[card.fallbackKey]
            : undefined
      return { ...card, value: val ?? null }
    }).filter((card) => card.value !== null)
  }, [stats])

  return (
    <AppLayout
      title="Admin Dashboard"
      actions={
        <>
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]" />
            <span>System-wide monitoring status active</span>
          </div>
          <button
            type="button"
            onClick={fetchAdminDashboard}
            disabled={loading}
            className="dp-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </>
      }
    >
      <div className="space-y-6">
        <FormAlert type="error" message={error} onDismiss={() => setError('')} />

        {/* System-Wide Stat Cards (Fixed 6 + 5 Layout) */}
        {loading && !stats ? (
          <div className={`${cardSurfaceClass} rounded-xl p-8 text-center text-sm text-zinc-400`}>
            Loading system-wide metrics...
          </div>
        ) : statCards.length === 0 ? (
          <div className={`${cardSurfaceClass} rounded-xl p-8 text-center text-sm text-zinc-400`}>
            No system metrics returned from dashboard endpoint.
          </div>
        ) : (
          <div>
            <DashboardStatGrid
              cards={statCards.slice(0, 6)}
              loading={loading}
              cardSurfaceClass={cardSurfaceClass}
              gridClass="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-3.5"
            />
            {statCards.length > 6 && (
              <DashboardStatGrid
                cards={statCards.slice(6)}
                loading={loading}
                cardSurfaceClass={cardSurfaceClass}
                gridClass="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3"
              />
            )}
          </div>
        )}

        {/* 3 Bottom Analytics Panels (Uptime %, Average Latency, HTTP Status Breakdown) */}
        <MonitoringInsightsPanel
          stats={stats}
          apis={apis}
          recentLogs={recentLogs}
          showLogsSection={false}
        />

        {/* Quick Navigation Cards (User Management, My Monitored APIs & Trial Activity) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link
            to="/admin/users"
            className={`${cardSurfaceClass} group flex items-center justify-between rounded-xl p-5`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-zinc-100">User Management</h2>
              </div>
              <p className="text-xs text-zinc-400">
                Browse accounts, inspect user details, and activate or deactivate access.
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-zinc-200" />
          </Link>

          <Link
            to="/user/apis"
            className={`${cardSurfaceClass} group flex items-center justify-between rounded-xl p-5`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-zinc-100">My Monitored APIs</h2>
              </div>
              <p className="text-xs text-zinc-400">
                Add endpoints, update Black-Box rules, toggle checks, and inspect live logs.
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-zinc-200" />
          </Link>

          <Link
            to="/admin/trials"
            className={`${cardSurfaceClass} group flex items-center justify-between rounded-xl p-5`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-violet-400" />
                <h2 className="text-sm font-semibold text-zinc-100">Trial Activity</h2>
              </div>
              <p className="text-xs text-zinc-400">
                Inspect public instant-check requests, tested URLs, and full diagnostic reasons.
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-zinc-200" />
          </Link>
        </div>
      </div>
    </AppLayout>
  )
}
