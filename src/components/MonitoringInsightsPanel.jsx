import {
  AlertCircle,
  AlertTriangle,
  BarChart2,
  CheckCircle2,
  Clock,
  Lightbulb,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUiPreferences } from '../context/UiPreferencesContext'
import {
  deriveMonitorHealthStatus,
  formatDateTime,
  formatDiagnosticText,
  formatResponseTime,
  getApiId,
} from '../utils/apiHelpers'
import { isFailedTelemetryLog } from '../utils/monitoringData'
import { HealthBadge, MethodBadge } from './StatusBadge'

export default function MonitoringInsightsPanel({
  stats,
  apis = [],
  recentLogs = [],
  onInspectIncident,
  sectionTitle,
}) {
  const navigate = useNavigate()
  const { preferences, accent, isCompact, cardSurfaceClass } = useUiPreferences()

  const widgets = preferences.visibleWidgets || {}
  const mode = preferences.workspaceMode || 'executive'
  const thresholdMs = preferences.latencyThresholdMs || 300
  const isExecutive = mode === 'executive'
  const isDevops = mode === 'devops'
  const isWarRoom = mode === 'warroom'

  const uptimeMetric = useMemo(() => {
    if (recentLogs.length > 0) {
      const upCount = recentLogs.filter((l) => deriveMonitorHealthStatus(l) === 'UP').length
      const pct = (upCount / recentLogs.length) * 100
      return {
        available: true,
        percentage: pct.toFixed(1),
        detail: `${upCount} UP out of ${recentLogs.length} recorded checks`,
      }
    }
    const upApis = Number(stats?.upApis ?? 0)
    const downApis = Number(stats?.downApis ?? 0)
    if (upApis + downApis > 0) {
      const pct = (upApis / (upApis + downApis)) * 100
      return {
        available: true,
        percentage: pct.toFixed(1),
        detail: `${upApis} of ${upApis + downApis} monitored endpoints currently UP`,
      }
    }
    return { available: false, percentage: null, detail: 'No health checks recorded yet.' }
  }, [recentLogs, stats])

  const latencySeries = useMemo(() => {
    const valid = recentLogs
      .filter(
        (l) =>
          l.responseTime !== null &&
          l.responseTime !== undefined &&
          !Number.isNaN(Number(l.responseTime))
      )
      .slice(0, 20)
      .reverse()

    if (valid.length === 0) {
      return { points: [], avgMs: null, maxMs: 0 }
    }

    const sum = valid.reduce((acc, item) => acc + Number(item.responseTime), 0)
    const maxMs = Math.max(...valid.map((item) => Number(item.responseTime)), 1)
    return {
      points: valid,
      avgMs: Math.round(sum / valid.length),
      maxMs,
    }
  }, [recentLogs])

  const statusBreakdown = useMemo(() => {
    const counts = new Map()
    recentLogs.forEach((log) => {
      if (log.statusCode === null || log.statusCode === undefined) return
      const code = String(log.statusCode)
      counts.set(code, (counts.get(code) || 0) + 1)
    })
    const entries = Array.from(counts.entries())
      .map(([code, count]) => ({ code, count }))
      .sort((a, b) => b.count - a.count)

    const total = entries.reduce((sum, e) => sum + e.count, 0)
    return { entries, total }
  }, [recentLogs])

  const displayedLogs = useMemo(() => {
    if (isWarRoom) {
      return recentLogs
        .filter((log) => {
          const failed = isFailedTelemetryLog(log)
          const slow =
            log.responseTime !== null &&
            log.responseTime !== undefined &&
            Number(log.responseTime) > thresholdMs
          return failed || slow
        })
        .slice(0, 12)
    }
    if (isExecutive) {
      // Executive View highlights a clean concise summary (prioritizing any failed checks + latest checks)
      return recentLogs.slice(0, 6)
    }
    return recentLogs.slice(0, 15)
  }, [recentLogs, isWarRoom, isExecutive, thresholdMs])

  const showTopGrid =
    widgets.uptimePercentage !== false ||
    widgets.avgLatencyGraph !== false ||
    widgets.httpStatusBreakdown !== false

  const showLogs = widgets.liveEndpointLogs !== false

  if (!showTopGrid && !showLogs) return null

  const cardPad = isExecutive ? 'p-6' : isDevops ? 'p-4' : 'p-5'
  const cellPy = isDevops ? 'py-1.5' : isCompact ? 'py-2' : 'py-3.5'

  const handleRowAction = (log, failed) => {
    if (failed) {
      onInspectIncident?.(log)
    } else if (log.apiId !== null && log.apiId !== undefined) {
      navigate(`/user/apis/${log.apiId}`, {
        state: {
          api:
            apis.find((a) => getApiId(a) === log.apiId) || {
              apiName: log.apiName,
              url: log.url,
              method: log.method,
            },
        },
      })
    }
  }

  return (
    <div className="space-y-5">
      {sectionTitle && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-tight text-zinc-100">{sectionTitle}</h2>
          <span className="font-mono text-[11px] text-zinc-500">Warn &gt; {thresholdMs}ms</span>
        </div>
      )}

      {showTopGrid && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Uptime Percentage */}
          {widgets.uptimePercentage !== false && (
            <section className={`${cardSurfaceClass} flex flex-col justify-between rounded-xl ${cardPad}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-emerald-400" />
                  <h3 className="text-sm font-semibold text-zinc-100">Uptime Percentage</h3>
                </div>
                <span className="font-mono text-[11px] text-zinc-500">Live Ratio</span>
              </div>

              {uptimeMetric.available ? (
                <div className="mt-4 space-y-3">
                  <div className="font-mono text-3xl font-bold tracking-tight text-emerald-400">
                    {uptimeMetric.percentage}%
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${Math.min(100, Number(uptimeMetric.percentage))}%` }}
                    />
                  </div>
                  <p className="text-xs text-zinc-400">{uptimeMetric.detail}</p>
                </div>
              ) : (
                <p className="mt-6 text-xs text-zinc-500">{uptimeMetric.detail}</p>
              )}
            </section>
          )}

          {/* Average Latency Graph */}
          {widgets.avgLatencyGraph !== false && (
            <section className={`${cardSurfaceClass} flex flex-col justify-between rounded-xl ${cardPad}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className={`h-4 w-4 ${accent.text}`} />
                  <h3 className="text-sm font-semibold text-zinc-100">Average Latency</h3>
                </div>
                {latencySeries.avgMs !== null && (
                  <span
                    className={`font-mono text-xs font-semibold ${
                      latencySeries.avgMs > thresholdMs ? 'text-amber-400' : 'text-zinc-200'
                    }`}
                  >
                    {latencySeries.avgMs} ms avg
                  </span>
                )}
              </div>

              {latencySeries.points.length > 0 ? (
                <div className="mt-4 space-y-2">
                  <div className="flex h-20 items-end gap-1 rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-2">
                    {latencySeries.points.map((pt, idx) => {
                      const rt = Number(pt.responseTime)
                      const heightPct = Math.max(
                        12,
                        Math.round((rt / latencySeries.maxMs) * 100)
                      )
                      const failed = isFailedTelemetryLog(pt)
                      const slow = rt > thresholdMs
                      const barClass = failed
                        ? 'bg-red-500/85'
                        : slow
                          ? 'bg-amber-400/90'
                          : 'bg-emerald-500/75 hover:bg-emerald-400'

                      return (
                        <div
                          key={pt.id ?? idx}
                          title={`${pt.apiName || 'Endpoint'}: ${rt} ms (${pt.status || 'CHECK'})`}
                          className={`flex-1 rounded-t-xs transition-all ${barClass}`}
                          style={{ height: `${heightPct}%` }}
                        />
                      )
                    })}
                  </div>
                  <div className="flex justify-between font-mono text-[11px] text-zinc-500">
                    <span>Last {latencySeries.points.length} checks</span>
                    <span>Peak: {latencySeries.maxMs} ms</span>
                  </div>
                </div>
              ) : (
                <p className="mt-6 text-xs text-zinc-500">
                  No latency readings recorded yet from monitoring logs.
                </p>
              )}
            </section>
          )}

          {/* HTTP Status Breakdown */}
          {widgets.httpStatusBreakdown !== false && (
            <section className={`${cardSurfaceClass} flex flex-col justify-between rounded-xl ${cardPad}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart2 className={`h-4 w-4 ${accent.text}`} />
                  <h3 className="text-sm font-semibold text-zinc-100">HTTP Status Breakdown</h3>
                </div>
                <span className="font-mono text-[11px] text-zinc-500">
                  {statusBreakdown.total} checks
                </span>
              </div>

              {statusBreakdown.entries.length > 0 ? (
                <div className="mt-4 space-y-2.5">
                  {statusBreakdown.entries.slice(0, 4).map((item) => {
                    const codeNum = Number(item.code)
                    const barColor =
                      codeNum >= 500
                        ? 'bg-red-500'
                        : codeNum >= 400
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    const pct = Math.round((item.count / statusBreakdown.total) * 100)
                    return (
                      <div key={item.code} className="space-y-1">
                        <div className="flex items-center justify-between font-mono text-xs">
                          <span className="text-zinc-200">HTTP {item.code}</span>
                          <span className="text-zinc-400">
                            {item.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                          <div
                            className={`h-full rounded-full ${barColor}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="mt-6 text-xs text-zinc-500">No HTTP status codes recorded yet.</p>
              )}
            </section>
          )}
        </div>
      )}

      {/* Live Endpoint Logs (distinct presentation per workspace mode) */}
      {showLogs && (
        <section className={`${cardSurfaceClass} overflow-hidden rounded-xl`}>
          {isWarRoom && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-500/30 bg-red-500/10 px-5 py-2.5 text-xs text-red-200">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                <span>
                  Incident War-Room Alert — {displayedLogs.length} failing or slow check(s)
                  (&gt; {thresholdMs}ms)
                </span>
              </div>
              <span className="font-mono text-[11px] text-red-300/90">
                Healthy 200 OK checks hidden
              </span>
            </div>
          )}

          <div className="dp-border flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5">
            <div className="flex items-center gap-2">
              <ShieldAlert
                className={`h-4 w-4 ${isWarRoom ? 'text-red-400' : accent.text}`}
              />
              <h3 className="text-sm font-semibold text-zinc-100">
                {isWarRoom
                  ? 'Incident War-Room Stream'
                  : isDevops
                    ? 'Live Endpoint Stream (Debug / DevOps)'
                    : 'Executive Check Summary'}
              </h3>
              <span className="rounded-md bg-zinc-800 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                {displayedLogs.length}
              </span>
            </div>
            <span className="text-xs text-zinc-400">
              Click any failed row to open the 3-Part Incident Drawer
            </span>
          </div>

          {displayedLogs.length === 0 ? (
            <div className="p-8 text-center">
              {isWarRoom && recentLogs.length > 0 ? (
                <div className="space-y-1">
                  <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-400" />
                  <p className="text-sm font-medium text-zinc-200">
                    No active incidents or slow endpoints
                  </p>
                  <p className="text-xs text-zinc-500">
                    All {recentLogs.length} recorded checks are UP and under {thresholdMs}ms.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-zinc-500">No endpoint logs recorded yet.</p>
              )}
            </div>
          ) : isWarRoom ? (
            <div className="divide-y divide-zinc-800/80">
              {displayedLogs.map((log, idx) => {
                const isSlow =
                  log.responseTime !== null &&
                  log.responseTime !== undefined &&
                  Number(log.responseTime) > thresholdMs
                return (
                  <div
                    key={log.id ?? `${log.apiId}-${idx}`}
                    onClick={() => onInspectIncident?.(log)}
                    className="cursor-pointer space-y-3 p-5 transition hover:bg-zinc-800/30"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <HealthBadge status={log.status} />
                        {log.method && <MethodBadge method={log.method} />}
                        <span className="font-semibold text-zinc-100">
                          {log.apiName || 'Monitored API'}
                        </span>
                        <span className="rounded border border-red-500/30 bg-red-500/10 px-2 py-0.5 font-mono text-xs text-red-300">
                          HTTP {log.statusCode ?? '—'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-xs">
                        <span className={isSlow ? 'font-semibold text-amber-400' : 'text-zinc-300'}>
                          {formatResponseTime(log.responseTime)}
                        </span>
                        <span className="text-zinc-500">{formatDateTime(log.createdAt)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-red-400">
                          <AlertCircle className="h-3.5 w-3.5" />
                          Why It Failed
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-200">
                          {formatDiagnosticText(log.reason) ||
                            (isSlow
                              ? `Latency exceeded ${thresholdMs}ms threshold.`
                              : 'No reason recorded.')}
                        </p>
                      </div>

                      <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                          <Lightbulb className="h-3.5 w-3.5" />
                          How to Fix It
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-200">
                          {formatDiagnosticText(log.suggestion) ||
                            'Inspect upstream endpoint logs and response headers.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : isExecutive ? (
            /* Executive View: Spacious Check Summary Cards */
            <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
              {displayedLogs.map((log, idx) => {
                const failed = isFailedTelemetryLog(log)
                const slow =
                  log.responseTime !== null &&
                  log.responseTime !== undefined &&
                  Number(log.responseTime) > thresholdMs
                return (
                  <div
                    key={log.id ?? `${log.apiId}-${idx}`}
                    onClick={() => handleRowAction(log, failed)}
                    className="dp-surface-elevated cursor-pointer rounded-xl border p-5 transition hover:border-zinc-700"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <HealthBadge status={log.status} />
                      <span className="font-mono text-xs text-zinc-300">
                        HTTP {log.statusCode ?? '—'}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      {log.method && <MethodBadge method={log.method} />}
                      <span className="truncate text-sm font-semibold text-zinc-100">
                        {log.apiName || 'Monitored API'}
                      </span>
                    </div>

                    {failed && log.reason && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-red-300/90">
                        {formatDiagnosticText(log.reason)}
                      </p>
                    )}

                    <div className="dp-border mt-4 flex items-center justify-between border-t pt-3 font-mono text-xs">
                      <span className={slow ? 'font-semibold text-amber-400' : 'text-zinc-300'}>
                        {formatResponseTime(log.responseTime)}
                      </span>
                      <span className="text-[11px] text-zinc-500">
                        {formatDateTime(log.createdAt)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            /* Debug / DevOps View: High-Density Terminal Table */
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left font-mono text-xs">
                <thead>
                  <tr className="dp-border border-b bg-zinc-950/70 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2">Code</th>
                    <th className="px-4 py-2">Endpoint</th>
                    <th className="px-4 py-2">Latency</th>
                    <th className="px-4 py-2">Diagnostic</th>
                    <th className="px-4 py-2">Timestamp</th>
                    <th className="px-4 py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {displayedLogs.map((log, idx) => {
                    const failed = isFailedTelemetryLog(log)
                    const slow =
                      log.responseTime !== null &&
                      log.responseTime !== undefined &&
                      Number(log.responseTime) > thresholdMs

                    return (
                      <tr
                        key={log.id ?? `${log.apiId}-${idx}`}
                        onClick={() => handleRowAction(log, failed)}
                        className="cursor-pointer transition hover:bg-zinc-800/40"
                      >
                        <td className={`px-4 ${cellPy}`}>
                          <HealthBadge status={log.status} />
                        </td>
                        <td className={`px-4 text-zinc-200 ${cellPy}`}>{log.statusCode ?? '—'}</td>
                        <td className={`px-4 ${cellPy}`}>
                          <div className="flex items-center gap-2">
                            {log.method && <MethodBadge method={log.method} />}
                            <span className="font-medium text-zinc-100">
                              {log.apiName || 'Monitored API'}
                            </span>
                          </div>
                        </td>
                        <td
                          className={`px-4 ${
                            slow ? 'font-semibold text-amber-400' : 'text-zinc-300'
                          } ${cellPy}`}
                        >
                          {formatResponseTime(log.responseTime)}
                        </td>
                        <td className={`max-w-xs truncate px-4 text-zinc-400 ${cellPy}`}>
                          {failed ? formatDiagnosticText(log.reason) || 'Error' : 'OK'}
                        </td>
                        <td className={`px-4 whitespace-nowrap text-zinc-400 ${cellPy}`}>
                          {formatDateTime(log.createdAt)}
                        </td>
                        <td className={`px-4 text-right font-medium whitespace-nowrap ${cellPy}`}>
                          {failed ? (
                            <span className="text-red-400 hover:text-red-300">
                              Inspect Incident
                            </span>
                          ) : (
                            <span className={accent.text}>View Logs</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
