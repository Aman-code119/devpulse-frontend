import { AlertCircle, ArrowUpRight, Clock, ExternalLink, Lightbulb, ShieldAlert, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUiPreferences } from '../context/UiPreferencesContext'
import {
  deriveMonitorHealthStatus,
  formatDateTime,
  formatDiagnosticText,
  formatResponseTime,
} from '../utils/apiHelpers'
import { HealthBadge, MethodBadge } from './StatusBadge'

export default function IncidentDrawer({ incident, onClose, showLogsLink = true }) {
  const { accent } = useUiPreferences()

  if (!incident) return null

  const apiId = incident.apiId ?? incident.Id ?? incident.id
  const apiName = incident.apiName || 'Monitored API'

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/55"
      />

      <aside
        aria-label="Live Incident Details"
        className="dp-surface relative z-10 flex h-full w-full max-w-lg flex-col border-l shadow-2xl shadow-black/70"
      >
        {/* Drawer Header */}
        <div className="dp-border flex items-center justify-between border-b px-6 py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 text-red-400">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-zinc-100">
                Incident Diagnostics
              </h2>
              <p className="truncate text-xs text-zinc-400">{apiName}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close incident drawer"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3-Part Incident Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {/* 1. What Failed */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-red-400" />
              1. What Failed
            </div>

            <div className="dp-surface-elevated space-y-3.5 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HealthBadge status={deriveMonitorHealthStatus(incident)} />
                  {incident.method && <MethodBadge method={incident.method} />}
                </div>
                <span className="rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-red-300">
                  HTTP {incident.statusCode ?? 'N/A'}
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-sm font-semibold text-zinc-100">{apiName}</div>
                {incident.url && (
                  <a
                    href={incident.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex max-w-full items-center gap-1 font-mono text-xs text-zinc-400 hover:underline ${accent.textHover}`}
                  >
                    <span className="truncate">{incident.url}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </a>
                )}
              </div>

              <div className="dp-border grid grid-cols-2 gap-3 border-t pt-3 text-xs">
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-zinc-500">
                    Response Time
                  </span>
                  <span className="mt-0.5 block font-mono text-sm font-medium text-zinc-200">
                    {formatResponseTime(incident.responseTime)}
                  </span>
                </div>
                <div>
                  <span className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-zinc-500">
                    <Clock className="h-3 w-3" />
                    Observed At
                  </span>
                  <span className="mt-0.5 block font-mono text-xs text-zinc-300">
                    {formatDateTime(incident.createdAt || incident.checkedAt)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Why It Failed */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-400">
              <AlertCircle className="h-3.5 w-3.5" />
              2. Why It Failed
            </div>
            <div className="rounded-xl border border-red-500/25 bg-red-500/[0.06] p-4">
              <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words text-zinc-200">
                {formatDiagnosticText(incident.reason) ||
                  'No failure reason was recorded for this health check.'}
              </p>
            </div>
          </section>

          {/* 3. How to Fix It */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <Lightbulb className="h-3.5 w-3.5" />
              3. How to Fix It
            </div>
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-4">
              <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words text-zinc-200">
                {formatDiagnosticText(incident.suggestion) ||
                  'No remediation suggestion was provided for this check.'}
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        {showLogsLink && apiId !== null && apiId !== undefined && (
          <div className="dp-border border-t px-6 py-4">
            <Link
              to={`/user/apis/${apiId}`}
              onClick={onClose}
              className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-sm transition ${accent.bg} ${accent.bgHover} ${accent.shadow}`}
            >
              View Full Endpoint Logs
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  )
}
