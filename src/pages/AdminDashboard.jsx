import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  FlaskConical,
  Globe,
  RefreshCw,
  Shield,
  UserCheck,
  Users,
  UserX,
  XCircle,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import AppLayout from '../components/AppLayout'
import FormAlert from '../components/FormAlert'
import IncidentDrawer from '../components/IncidentDrawer'
import MonitoringInsightsPanel from '../components/MonitoringInsightsPanel'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import { unwrapPayload } from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'
import { fetchAggregatedMonitoringData } from '../utils/monitoringData'

const KNOWN_STAT_META = {
  totalUsers: {
    label: 'Total Users',
    icon: Users,
    color: 'text-zinc-100',
    iconBox: 'border-zinc-700 bg-zinc-800/80 text-zinc-200',
  },
  activeUsers: {
    label: 'Active Users',
    icon: UserCheck,
    color: 'text-emerald-300',
    iconBox: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  },
  inactiveUsers: {
    label: 'Inactive Users',
    icon: UserX,
    color: 'text-zinc-400',
    iconBox: 'border-zinc-700 bg-zinc-800/60 text-zinc-400',
  },
  inActiveUsers: {
    label: 'Inactive Users',
    icon: UserX,
    color: 'text-zinc-400',
    iconBox: 'border-zinc-700 bg-zinc-800/60 text-zinc-400',
  },
  totalApis: {
    label: 'Total APIs',
    icon: Globe,
    color: 'text-sky-300',
    iconBox: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
  },
  activeApis: {
    label: 'Active APIs',
    icon: Activity,
    color: 'text-blue-300',
    iconBox: 'border-blue-500/30 bg-blue-500/10 text-blue-400',
  },
  inActiveApis: {
    label: 'Inactive APIs',
    icon: Activity,
    color: 'text-zinc-400',
    iconBox: 'border-zinc-700 bg-zinc-800/60 text-zinc-400',
  },
  inactiveApis: {
    label: 'Inactive APIs',
    icon: Activity,
    color: 'text-zinc-400',
    iconBox: 'border-zinc-700 bg-zinc-800/60 text-zinc-400',
  },
  upApis: {
    label: 'Up APIs',
    icon: CheckCircle2,
    color: 'text-emerald-300',
    iconBox: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  },
  downApis: {
    label: 'Down APIs',
    icon: XCircle,
    color: 'text-red-300',
    iconBox: 'border-red-500/30 bg-red-500/10 text-red-400',
  },
  totalAlerts: {
    label: 'Total Alerts',
    icon: Bell,
    color: 'text-amber-300',
    iconBox: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  },
  openAlerts: {
    label: 'Open Alerts',
    icon: AlertTriangle,
    color: 'text-red-300',
    iconBox: 'border-red-500/30 bg-red-500/10 text-red-400',
  },
  resolvedAlerts: {
    label: 'Resolved Alerts',
    icon: Shield,
    color: 'text-emerald-300',
    iconBox: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  },
  totalTrials: {
    label: 'Total Trials',
    icon: FlaskConical,
    color: 'text-violet-300',
    iconBox: 'border-violet-500/30 bg-violet-500/10 text-violet-400',
  },
  totalTrialChecks: {
    label: 'Total Trial Checks',
    icon: FlaskConical,
    color: 'text-violet-300',
    iconBox: 'border-violet-500/30 bg-violet-500/10 text-violet-400',
  },
}

function formatStatLabel(key) {
  if (KNOWN_STAT_META[key]?.label) return KNOWN_STAT_META[key].label
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim()
}

export default function AdminDashboard() {
  const { preferences, isCompact, cardSurfaceClass, openCustomizer } = useUiPreferences()

  const [stats, setStats] = useState(null)
  const [apis, setApis] = useState([])
  const [recentLogs, setRecentLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeIncident, setActiveIncident] = useState(null)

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

  const statEntries = useMemo(() => {
    if (!stats || typeof stats !== 'object') return []
    return Object.entries(stats)
      .filter(([, val]) => typeof val === 'number' || typeof val === 'string' || typeof val === 'boolean')
      .map(([key, val]) => {
        const meta = KNOWN_STAT_META[key] || {
          label: formatStatLabel(key),
          icon: Activity,
          color: 'text-zinc-100',
          iconBox: 'border-zinc-700 bg-zinc-800/80 text-zinc-300',
        }
        return { key, value: val, ...meta }
      })
  }, [stats])

  const mode = preferences.workspaceMode || 'executive'
  const cardPad = mode === 'executive' ? 'p-6' : mode === 'devops' ? 'p-3.5' : isCompact ? 'p-4' : 'p-5'
  const adminOverview = preferences.adminOverview || {}
  const showSystemSummary = adminOverview.adminSystemSummary !== false
  const showInsights = adminOverview.adminMonitoringInsights !== false
  const showTrialLinks = adminOverview.adminTrialQuickLinks !== false

  return (
    <AppLayout
      title="Admin Dashboard"
      subtitle="System-wide user, endpoint, alert, and trial telemetry"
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

        {!showSystemSummary && !showInsights && !showTrialLinks && (
          <div className="dp-border rounded-2xl border border-dashed bg-zinc-900/30 p-8 text-center">
            <p className="text-sm text-zinc-400">All Admin Overview sections are currently hidden.</p>
            <button
              type="button"
              onClick={openCustomizer}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/15 px-3.5 py-2 text-xs font-medium text-amber-300 hover:bg-amber-500/25"
            >
              Open Command Center Customizer
            </button>
          </div>
        )}

        {/* System-Wide Stat Cards */}
        {showSystemSummary &&
          (loading && !stats ? (
            <div className={`${cardSurfaceClass} rounded-xl p-8 text-center text-sm text-zinc-400`}>
              Loading system-wide metrics...
            </div>
          ) : statEntries.length === 0 ? (
            <div className={`${cardSurfaceClass} rounded-xl p-8 text-center text-sm text-zinc-400`}>
              No system metrics returned from dashboard endpoint.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statEntries.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.key}
                    className={`${cardSurfaceClass} rounded-xl ${cardPad}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-zinc-400">{item.label}</span>
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-lg border ${item.iconBox}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <div className={`mt-3 font-mono text-2xl font-semibold tracking-tight ${item.color}`}>
                      {String(item.value)}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}

        {/* Admin Monitoring Insights Section (Real Backend Data Only) */}
        {showInsights && (
          <MonitoringInsightsPanel
            sectionTitle="Admin Monitoring Insights"
            stats={stats}
            apis={apis}
            recentLogs={recentLogs}
            onInspectIncident={setActiveIncident}
          />
        )}

        {/* Quick Navigation Cards (User Management & Trial Activity) */}
        {showTrialLinks && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Link
              to="/admin/users"
              className={`${cardSurfaceClass} group flex items-center justify-between rounded-xl ${cardPad}`}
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
              to="/admin/trials"
              className={`${cardSurfaceClass} group flex items-center justify-between rounded-xl ${cardPad}`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-violet-400" />
                  <h2 className="text-sm font-semibold text-zinc-100">Trial Activity</h2>
                </div>
                <p className="text-xs text-zinc-400">
                  Inspect public instant-check requests, tested URLs, and diagnostic outcomes.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-zinc-200" />
            </Link>
          </div>
        )}
      </div>

      <IncidentDrawer
        incident={activeIncident}
        onClose={() => setActiveIncident(null)}
      />
    </AppLayout>
  )
}
