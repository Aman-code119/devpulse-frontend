import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Clock,
  Cpu,
  Globe,
  Lightbulb,
  Send,
  Timer,
} from 'lucide-react'
import { useEffect, useState } from 'react'

const SCENARIOS = {
  healthy: {
    id: 'healthy',
    tabLabel: '200 OK — Healthy',
    method: 'GET',
    endpoint: 'https://api.devpulse.dev/v1/orders',
    statusBadge: '200 OK · UP',
    latency: '44 ms',
    queueLabel: 'Standby (Healthy)',
    reasonTitle: 'Root Cause (Reason)',
    reasonText:
      'Request processed successfully. Target API responded within SLA and passed payload validation.',
    fixTitle: 'Recommended Fix (Suggestion)',
    fixText: 'API is healthy and responding normally. No remediation action required.',
  },
  incident: {
    id: 'incident',
    tabLabel: '502 Bad Gateway — Incident',
    method: 'GET',
    endpoint: 'https://api.devpulse.dev/v1/payments/sync',
    statusBadge: '502 BAD GATEWAY · DOWN',
    latency: '892 ms',
    queueLabel: 'Email Alert Queued',
    reasonTitle: 'Root Cause (Reason)',
    reasonText:
      'Upstream payment gateway timed out after 5000 ms waiting on connection pool availability.',
    fixTitle: 'Recommended Fix (Suggestion)',
    fixText:
      'Inspect upstream payment worker health, increase gateway timeout threshold, and verify pool limits.',
  },
}

const PIPELINE_NODES = [
  { id: 'scheduler', label: 'Probe Scheduler', sub: '60s cadence', icon: Timer },
  { id: 'client', label: 'HTTP Client', sub: 'TLS + Headers', icon: Send },
  { id: 'target', label: 'Target Endpoint', sub: 'Live response', icon: Globe },
  { id: 'engine', label: 'Diagnostic Engine', sub: 'Status & root cause', icon: Cpu },
  { id: 'queue', label: 'Alert Queue', sub: 'Notification router', icon: BellRing },
]

export default function MonitoringAnimation() {
  const [scenarioKey, setScenarioKey] = useState('healthy')
  const [autoCycle, setAutoCycle] = useState(true)

  useEffect(() => {
    if (!autoCycle) return undefined
    const timer = setInterval(() => {
      setScenarioKey((prev) => (prev === 'healthy' ? 'incident' : 'healthy'))
    }, 5200)
    return () => clearInterval(timer)
  }, [autoCycle])

  const handleSelectScenario = (key) => {
    setScenarioKey(key)
    setAutoCycle(false)
  }

  const active = SCENARIOS[scenarioKey]
  const isIncident = scenarioKey === 'incident'

  return (
    <div className="rounded-2xl border border-zinc-800/90 bg-[#0D1017]/95 p-5 shadow-[0_24px_64px_-24px_rgba(0,0,0,0.85)] sm:p-6">
      {/* Header + Scenario Switcher */}
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-800/80 pb-5 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isIncident
                ? 'animate-pulse bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.9)]'
                : 'animate-pulse bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]'
            }`}
          />
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-zinc-100 sm:text-base">
              Live Request Trace &amp; Root-Cause Engine
            </h3>
            <p className="text-xs text-zinc-400">
              End-to-end probe execution, HTTP classification, and instant remediation insight
            </p>
          </div>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/90 p-1">
          <button
            type="button"
            onClick={() => handleSelectScenario('healthy')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              !isIncident
                ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                : 'border border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            200 OK — Healthy
          </button>
          <button
            type="button"
            onClick={() => handleSelectScenario('incident')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              isIncident
                ? 'border border-rose-500/35 bg-rose-500/15 text-rose-300'
                : 'border border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            502 Bad Gateway — Incident
          </button>
        </div>
      </div>

      {/* Animated Horizontal Request Pipeline */}
      <div className="mt-6 rounded-xl border border-zinc-800/80 bg-[#090B10] p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:items-center lg:gap-0">
          {PIPELINE_NODES.map((node, index) => {
            const Icon = node.icon
            const isAlertNode = node.id === 'queue'
            const isHighlightedIncident =
              isIncident && (node.id === 'target' || node.id === 'engine' || node.id === 'queue')

            const nodeBorder = isHighlightedIncident
              ? 'border-rose-500/40 bg-rose-500/[0.08]'
              : 'border-emerald-500/30 bg-emerald-500/[0.06]'

            const iconTone = isHighlightedIncident
              ? 'border-rose-500/35 bg-rose-500/15 text-rose-300'
              : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'

            const trackColor = isIncident
              ? 'via-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.9)]'
              : 'via-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]'

            return (
              <div key={node.id} className="contents lg:flex lg:flex-1 lg:items-center">
                <div
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors duration-300 lg:min-w-0 lg:flex-1 ${nodeBorder}`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconTone}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-zinc-100">{node.label}</p>
                    <p
                      className={`truncate font-mono text-[10px] ${
                        isAlertNode && isIncident ? 'text-amber-300' : 'text-zinc-400'
                      }`}
                    >
                      {isAlertNode ? active.queueLabel : node.sub}
                    </p>
                  </div>
                </div>

                {index < PIPELINE_NODES.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="relative mx-1.5 hidden h-[2px] w-7 shrink-0 overflow-hidden rounded-full bg-zinc-800 lg:block xl:w-10"
                  >
                    <div
                      className={`animate-dp-pulse-travel h-full w-1/2 rounded-full bg-gradient-to-r from-transparent to-transparent ${trackColor}`}
                      style={{ animationDelay: `${index * 260}ms` }}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Clean Aligned Diagnostic Panel */}
      <div className="mt-5 rounded-xl border border-zinc-800/90 bg-zinc-950/75 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <span className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-200">
              {active.method}
            </span>
            <span className="truncate font-mono text-xs text-zinc-200 sm:text-sm">
              {active.endpoint}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                isIncident
                  ? 'border-rose-500/35 bg-rose-500/15 text-rose-300'
                  : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isIncident ? 'bg-rose-400' : 'bg-emerald-400'
                }`}
              />
              {active.statusBadge}
            </span>

            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 font-mono text-xs text-zinc-300">
              <Clock className="h-3 w-3 text-cyan-400" />
              {active.latency}
            </span>
          </div>
        </div>

        {/* Side-by-Side Reason & Recommended Fix */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div
            className={`rounded-xl border p-4 ${
              isIncident
                ? 'border-rose-500/25 bg-rose-500/[0.06]'
                : 'border-emerald-500/25 bg-emerald-500/[0.06]'
            }`}
          >
            <div
              className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                isIncident ? 'text-rose-300' : 'text-emerald-300'
              }`}
            >
              {isIncident ? (
                <AlertCircle className="h-3.5 w-3.5" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              {active.reasonTitle}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-zinc-200">{active.reasonText}</p>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              isIncident
                ? 'border-amber-500/25 bg-amber-500/[0.06]'
                : 'border-zinc-800 bg-zinc-900/60'
            }`}
          >
            <div
              className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                isIncident ? 'text-amber-300' : 'text-zinc-300'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
              {active.fixTitle}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-zinc-200">{active.fixText}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
