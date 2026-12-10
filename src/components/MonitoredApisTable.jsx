import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Edit2,
  ExternalLink,
  FileText,
  Pause,
  Play,
  Trash2,
} from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { getApiHealthStatus, getApiId, isApiActive } from '../utils/apiHelpers'
import { HealthBadge, MethodBadge } from './StatusBadge'

function isApiFailingOrInactive(item) {
  if (!isApiActive(item)) return true
  return getApiHealthStatus(item) === 'DOWN'
}

function renderBlackBoxBadges(item) {
  const hasHeaders =
    item?.headers && typeof item.headers === 'object' && Object.keys(item.headers).length > 0
  const hasBody = typeof item?.requestBody === 'string' && item.requestBody.trim().length > 0
  const hasExpectedStatus =
    item?.expectedStatusCode !== undefined && item?.expectedStatusCode !== null

  if (!hasHeaders && !hasBody && !hasExpectedStatus) return null

  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
      {hasHeaders && (
        <span className="rounded border border-cyan-500/25 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-cyan-300">
          Headers
        </span>
      )}
      {hasBody && (
        <span className="rounded border border-violet-500/25 bg-violet-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-violet-300">
          Body
        </span>
      )}
      {hasExpectedStatus && (
        <span className="rounded border border-amber-500/25 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-300">
          Expect {item.expectedStatusCode}
        </span>
      )}
    </div>
  )
}

export default function MonitoredApisTable({
  apis,
  togglingId = null,
  onToggleStatus,
  onEdit,
  onDelete,
  showInspectText = false,
  forceCardGrid = false,
}) {
  const navigate = useNavigate()
  const { preferences, accent, isCompact, cardSurfaceClass, setWorkspaceMode } = useUiPreferences()

  const mode = preferences.workspaceMode || 'executive'
  const isDevops = !forceCardGrid && mode === 'devops'
  const isWarRoom = !forceCardGrid && mode === 'warroom'
  const showCardLayout = forceCardGrid || mode === 'executive'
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

  const renderStateToggle = (item, hasValidId, active, toggling, cardButton = false) => (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      disabled={toggling || !hasValidId}
      onClick={(e) => {
        e.stopPropagation()
        onToggleStatus?.(item)
      }}
      title={active ? 'Deactivate monitoring' : 'Activate monitoring'}
      className={
        cardButton
          ? `flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
              active
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
            }`
          : `inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
              active
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                : 'border-zinc-700 bg-zinc-800 text-zinc-400 hover:bg-zinc-700/70'
            }`
      }
    >
      {cardButton ? (
        <>
          {active ? (
            <Pause className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Play className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{toggling ? 'Updating...' : active ? 'Deactivate' : 'Activate'}</span>
        </>
      ) : (
        <>
          <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
          <span>{toggling ? 'Updating...' : active ? 'Active' : 'Inactive'}</span>
        </>
      )}
    </button>
  )

  const renderCardActionRow = (item, hasValidId, active, toggling) => (
    <div
      className="dp-border mt-3 grid w-full grid-cols-2 gap-2 border-t border-slate-800/80 pt-3"
      onClick={(e) => e.stopPropagation()}
    >
      {renderStateToggle(item, hasValidId, active, toggling, true)}

      <button
        type="button"
        disabled={!hasValidId}
        onClick={(e) => {
          e.stopPropagation()
          openDetails(item)
        }}
        title="Inspect Monitoring & Logs"
        className={`flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium transition hover:border-emerald-500/40 hover:bg-slate-800 disabled:opacity-50 ${accent.text}`}
      >
        <FileText className="h-3.5 w-3.5 shrink-0" />
        <span>Logs</span>
      </button>

      {onEdit && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onEdit(item)
          }}
          title="Edit API"
          className="flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
        >
          <Edit2 className="h-3.5 w-3.5 shrink-0" />
          <span>Edit</span>
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onDelete(item)
          }}
          title="Delete API"
          className="flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 transition hover:border-rose-500/50 hover:bg-rose-500/20"
        >
          <Trash2 className="h-3.5 w-3.5 shrink-0" />
          <span>Delete</span>
        </button>
      )}
    </div>
  )

  const renderActions = (item, hasValidId) => (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        disabled={!hasValidId}
        onClick={(e) => {
          e.stopPropagation()
          openDetails(item)
        }}
        title="Inspect Monitoring & Logs"
        className={`inline-flex items-center gap-1 rounded-lg p-1.5 text-xs font-medium transition hover:bg-zinc-800 disabled:opacity-50 ${
          showInspectText ? `${accent.text} ${accent.textHover} px-2` : 'text-zinc-400 hover:text-zinc-100'
        }`}
      >
        {showInspectText && <span>Inspect</span>}
        <ExternalLink className="h-3.5 w-3.5" />
      </button>

      {onEdit && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onEdit(item)
          }}
          title="Edit API"
          className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </button>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onDelete(item)
          }}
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
      ) : showCardLayout ? (
        /* Unified Compact 3-Column Card Grid Layout */
        <div className={`grid w-full grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 ${forceCardGrid ? '' : 'p-4'}`}>
          {displayedApis.map((item, idx) => {
            const apiId = getApiId(item)
            const hasValidId = apiId !== null && apiId !== undefined
            const active = isApiActive(item)
            const currentHealth = getApiHealthStatus(item)
            const toggling = hasValidId && togglingId === apiId

            return (
              <div
                key={hasValidId ? apiId : idx}
                onClick={() => openDetails(item)}
                className={`${cardSurfaceClass} box-border flex w-full cursor-pointer flex-col justify-between overflow-hidden rounded-xl p-4 transition duration-200 hover:-translate-y-0.5 hover:border-slate-600/80`}
              >
                <div className="space-y-2.5">
                  {/* Top Row: Live Status + Active/Paused + Method + Interval */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <HealthBadge status={currentHealth} />
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          active
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                            : 'border-slate-600/60 bg-slate-800/80 text-slate-300'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            active ? 'bg-emerald-400' : 'bg-slate-400'
                          }`}
                        />
                        {active ? 'ACTIVE' : 'PAUSED'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <MethodBadge method={item.method} />
                      <span className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900/90 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-300">
                        <Clock className="h-3 w-3 text-slate-400" />
                        {item.monitoringInterval !== undefined && item.monitoringInterval !== null
                          ? `${item.monitoringInterval}s`
                          : '—'}
                      </span>
                    </div>
                  </div>

                  {/* Middle: API Name + Clickable Truncated URL + Black-Box Badges */}
                  <div className="space-y-1">
                    <h3 className="truncate text-[15px] font-semibold text-slate-100">
                      {item.apiName || 'Unnamed API'}
                    </h3>

                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title={item.url}
                        className={`inline-flex max-w-full items-center gap-1 font-mono text-xs text-slate-300 hover:underline ${accent.textHover}`}
                      >
                        <span className="truncate">{item.url}</span>
                        <ArrowUpRight className="h-3 w-3 shrink-0 opacity-70" />
                      </a>
                    ) : (
                      <span className="block font-mono text-xs text-slate-500">—</span>
                    )}

                    {renderBlackBoxBadges(item)}
                  </div>
                </div>

                {/* Bottom Action Bar (2x2 Non-Truncating Grid) */}
                {renderCardActionRow(item, hasValidId, active, toggling)}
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
                const currentHealth = getApiHealthStatus(item)
                const toggling = hasValidId && togglingId === apiId

                return (
                  <tr
                    key={hasValidId ? apiId : idx}
                    onClick={() => openDetails(item)}
                    className="cursor-pointer transition hover:bg-zinc-800/40"
                  >
                    <td className={`px-4 ${cellPy}`}>
                      <div className="space-y-1">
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
                          <HealthBadge status={currentHealth} />
                        </div>
                        {renderBlackBoxBadges(item)}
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
                      {renderStateToggle(item, hasValidId, active, toggling, false)}
                    </td>

                    <td className={`px-4 text-right ${cellPy}`} onClick={(e) => e.stopPropagation()}>
                      {renderActions(item, hasValidId, false)}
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
