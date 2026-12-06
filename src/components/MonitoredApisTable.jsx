import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Edit2,
  ExternalLink,
  Trash2,
} from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { getApiId, isApiActive, normalizeStatus } from '../utils/apiHelpers'
import { HealthBadge, MethodBadge } from './StatusBadge'

function isApiFailingOrInactive(item) {
  if (!isApiActive(item)) return true
  const rawStatus = normalizeStatus(
    item.currentStatus || item.healthStatus || (typeof item.status === 'string' ? item.status : '')
  )
  return rawStatus === 'DOWN' || rawStatus === 'ERROR' || rawStatus === 'FAILED'
}

export default function MonitoredApisTable({
  apis,
  togglingId = null,
  onToggleStatus,
  onEdit,
  onDelete,
  showInspectText = false,
}) {
  const navigate = useNavigate()
  const { preferences, accent, isCompact, cardSurfaceClass, setWorkspaceMode } = useUiPreferences()

  const mode = preferences.workspaceMode || 'executive'
  const isDevops = mode === 'devops'
  const isWarRoom = mode === 'warroom'
  const cellPy = isDevops ? 'py-1.5' : isCompact ? 'py-2.5' : 'py-3.5'

  const displayedApis = useMemo(() => {
    if (!isWarRoom) return apis
    return apis.filter(isApiFailingOrInactive)
  }, [apis, isWarRoom])

  const openDetails = (item) => {
    const apiId = getApiId(item)
    if (apiId === null || apiId === undefined) return
    navigate(`/user/apis/${apiId}`, { state: { api: item } })
  }

  const renderStateToggle = (item, apiId, hasValidId, active, toggling) => (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      disabled={toggling || !hasValidId}
      onClick={(e) => {
        e.stopPropagation()
        onToggleStatus?.(item)
      }}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
        active
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
          : 'border-zinc-700 bg-zinc-800 text-zinc-400 hover:bg-zinc-700/70'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
      {toggling ? 'Updating...' : active ? 'Active' : 'Inactive'}
    </button>
  )

  const renderActions = (item, hasValidId) => (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        disabled={!hasValidId}
        onClick={() => openDetails(item)}
        title="Inspect Monitoring & Logs"
        className={`inline-flex items-center gap-1 rounded-lg p-1.5 text-xs font-medium transition hover:bg-zinc-800 disabled:opacity-50 ${
          showInspectText
            ? `${accent.text} ${accent.textHover} px-2`
            : 'text-zinc-400 hover:text-zinc-100'
        }`}
      >
        {showInspectText && <span>Inspect</span>}
        <ExternalLink className="h-3.5 w-3.5" />
      </button>

      {onEdit && (
        <button
          type="button"
          onClick={() => onEdit(item)}
          title="Edit API"
          className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(item)}
          title="Delete API"
          className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )

  return (
    <div>
      {isWarRoom && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <span>
              Incident War-Room Active — Showing {displayedApis.length} failing or inactive API(s)
              (hiding healthy endpoints)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setWorkspaceMode('executive')}
            className="rounded-md border border-red-400/30 bg-red-500/15 px-2.5 py-1 text-[11px] font-medium text-red-100 hover:bg-red-500/25"
          >
            Show All (Executive)
          </button>
        </div>
      )}

      {isWarRoom && displayedApis.length === 0 ? (
        <div className="p-8 text-center">
          <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-400" />
          <p className="mt-2 text-sm font-medium text-zinc-200">
            All {apis.length} monitored API(s) are active and healthy
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            No failing or inactive endpoints to display in Incident War-Room mode.
          </p>
        </div>
      ) : mode === 'executive' ? (
        /* Executive View: Spacious Endpoint Cards */
        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
          {displayedApis.map((item, idx) => {
            const apiId = getApiId(item)
            const hasValidId = apiId !== null && apiId !== undefined
            const active = isApiActive(item)
            const currentHealth =
              item.currentStatus ||
              item.healthStatus ||
              (typeof item.status === 'string' ? item.status : null)
            const toggling = hasValidId && togglingId === apiId

            return (
              <div
                key={hasValidId ? apiId : idx}
                onClick={() => openDetails(item)}
                className={`${cardSurfaceClass} flex cursor-pointer flex-col justify-between rounded-xl p-6`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <MethodBadge method={item.method} />
                        {currentHealth && <HealthBadge status={currentHealth} />}
                      </div>
                      <h3 className="truncate pt-1 text-base font-semibold text-zinc-100">
                        {item.apiName || 'Unnamed API'}
                      </h3>
                    </div>
                  </div>

                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      title={item.url}
                      className={`inline-flex max-w-full items-center gap-1 font-mono text-xs text-zinc-400 hover:underline ${accent.textHover}`}
                    >
                      <span className="truncate">{item.url}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0 opacity-70" />
                    </a>
                  ) : (
                    <span className="block font-mono text-xs text-zinc-500">—</span>
                  )}
                </div>

                <div
                  className="dp-border mt-5 flex items-center justify-between gap-2 border-t pt-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-2.5">
                    {renderStateToggle(item, apiId, hasValidId, active, toggling)}
                    <span className="font-mono text-xs text-zinc-400">
                      {item.monitoringInterval !== undefined && item.monitoringInterval !== null
                        ? `${item.monitoringInterval}s`
                        : '—'}
                    </span>
                  </div>
                  {renderActions(item, hasValidId)}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* Debug / DevOps & War-Room: High-Density Terminal Table */
        <div className="overflow-x-auto">
          <table className={`w-full border-collapse text-left ${isDevops ? 'font-mono text-xs' : 'text-sm'}`}>
            <thead>
              <tr className="dp-border border-b bg-zinc-950/60 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <th className="px-4 py-2.5">API Name</th>
                <th className="px-4 py-2.5">Method</th>
                <th className="px-4 py-2.5">URL</th>
                <th className="px-4 py-2.5">Interval</th>
                <th className="px-4 py-2.5">State</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {displayedApis.map((item, idx) => {
                const apiId = getApiId(item)
                const hasValidId = apiId !== null && apiId !== undefined
                const active = isApiActive(item)
                const currentHealth =
                  item.currentStatus ||
                  item.healthStatus ||
                  (typeof item.status === 'string' ? item.status : null)
                const toggling = hasValidId && togglingId === apiId

                return (
                  <tr
                    key={hasValidId ? apiId : idx}
                    onClick={() => openDetails(item)}
                    className="cursor-pointer transition hover:bg-zinc-800/40"
                  >
                    <td className={`px-4 ${cellPy}`}>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            openDetails(item)
                          }}
                          className={`text-left font-medium text-zinc-100 transition hover:underline ${accent.textHover}`}
                        >
                          {item.apiName || 'Unnamed API'}
                        </button>
                        {currentHealth && <HealthBadge status={currentHealth} />}
                      </div>
                    </td>

                    <td className={`px-4 ${cellPy}`}>
                      <MethodBadge method={item.method} />
                    </td>

                    <td className={`max-w-xs px-4 ${cellPy}`} onClick={(e) => e.stopPropagation()}>
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title={item.url}
                          className={`inline-flex max-w-full items-center gap-1 font-mono text-xs text-zinc-400 transition hover:underline ${accent.textHover}`}
                        >
                          <span className="truncate">{item.url}</span>
                          <ArrowUpRight className="h-3 w-3 shrink-0 opacity-70" />
                        </a>
                      ) : (
                        <span className="font-mono text-xs text-zinc-500">—</span>
                      )}
                    </td>

                    <td className={`px-4 font-mono text-xs text-zinc-300 ${cellPy}`}>
                      {item.monitoringInterval !== undefined && item.monitoringInterval !== null
                        ? `${item.monitoringInterval}s`
                        : '—'}
                    </td>

                    <td className={`px-4 ${cellPy}`} onClick={(e) => e.stopPropagation()}>
                      {renderStateToggle(item, apiId, hasValidId, active, toggling)}
                    </td>

                    <td className={`px-4 text-right ${cellPy}`} onClick={(e) => e.stopPropagation()}>
                      {renderActions(item, hasValidId)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
