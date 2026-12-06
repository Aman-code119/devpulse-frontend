const TELEMETRY_BARS = [
  { h: 38, tone: 'emerald', delay: '0ms' },
  { h: 46, tone: 'emerald', delay: '120ms' },
  { h: 32, tone: 'emerald', delay: '240ms' },
  { h: 42, tone: 'emerald', delay: '360ms' },
  { h: 52, tone: 'emerald', delay: '480ms' },
  { h: 36, tone: 'emerald', delay: '600ms' },
  { h: 72, tone: 'amber', delay: '720ms' },
  { h: 40, tone: 'emerald', delay: '840ms' },
  { h: 34, tone: 'emerald', delay: '960ms' },
  { h: 44, tone: 'emerald', delay: '1080ms' },
  { h: 48, tone: 'emerald', delay: '1200ms' },
  { h: 35, tone: 'emerald', delay: '1320ms' },
  { h: 68, tone: 'amber', delay: '1440ms' },
  { h: 40, tone: 'emerald', delay: '1560ms' },
  { h: 36, tone: 'emerald', delay: '1680ms' },
  { h: 92, tone: 'red', delay: '1800ms' },
  { h: 86, tone: 'red', delay: '1920ms' },
  { h: 44, tone: 'emerald', delay: '2040ms' },
  { h: 38, tone: 'emerald', delay: '2160ms' },
  { h: 48, tone: 'emerald', delay: '2280ms' },
  { h: 64, tone: 'amber', delay: '2400ms' },
  { h: 36, tone: 'emerald', delay: '2520ms' },
  { h: 42, tone: 'emerald', delay: '2640ms' },
  { h: 34, tone: 'emerald', delay: '2760ms' },
]

const BAR_TONES = {
  emerald: 'bg-emerald-400/85 shadow-[0_0_8px_rgba(16,185,129,0.45)]',
  amber: 'bg-amber-400/90 shadow-[0_0_8px_rgba(251,191,36,0.45)]',
  red: 'bg-red-500/95 shadow-[0_0_10px_rgba(239,68,68,0.6)]',
}

export default function MonitoringAnimation() {
  return (
    <div className="dp-surface relative overflow-hidden rounded-xl border p-3.5 shadow-lg shadow-black/40">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
          Live Latency &amp; Packet Stream
        </span>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950/90 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-200">
          <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
          AVG: 48ms | 99.9% UP
        </span>
      </div>

      {/* 24 Vertical Telemetry Bars */}
      <div className="my-2.5 flex h-11 items-end gap-1 rounded-lg border border-zinc-800/90 bg-zinc-950/85 px-2.5 py-2">
        {TELEMETRY_BARS.map((bar, idx) => (
          <div
            key={idx}
            className={`animate-dp-bar flex-1 rounded-t-xs ${BAR_TONES[bar.tone]}`}
            style={{
              height: `${bar.h}%`,
              animationDelay: bar.delay,
            }}
          />
        ))}
      </div>

      {/* Incoming Health Checks + Default Expanded 502 Diagnostic */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800/60 bg-zinc-950/55 px-2.5 py-1.5 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.85)]" />
            <span className="shrink-0 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
              200 OK
            </span>
            <span className="truncate font-mono text-[11px] text-zinc-300">GET /v1/health</span>
          </div>
          <div className="flex shrink-0 items-center gap-2.5 font-mono text-[11px]">
            <span className="text-zinc-300">42ms</span>
            <span className="hidden text-zinc-500 sm:inline">18:54:02</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800/60 bg-zinc-950/55 px-2.5 py-1.5 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.85)]" />
            <span className="shrink-0 rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
              401 Unauthorized
            </span>
            <span className="truncate font-mono text-[11px] text-zinc-300">POST /v1/orders</span>
          </div>
          <div className="flex shrink-0 items-center gap-2.5 font-mono text-[11px]">
            <span className="text-amber-300">118ms</span>
            <span className="hidden text-zinc-500 sm:inline">18:54:17</span>
          </div>
        </div>

        {/* 502 Row Expanded by Default */}
        <div className="rounded-lg border border-red-500/30 bg-red-500/[0.06] p-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.9)]" />
              <span className="shrink-0 rounded border border-red-500/40 bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-red-300">
                502 Bad Gateway
              </span>
              <span className="truncate font-mono text-[11px] font-medium text-zinc-100">
                GET /v1/payments
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2.5 font-mono text-[11px]">
              <span className="text-red-300">892ms</span>
              <span className="hidden text-zinc-500 sm:inline">18:54:31</span>
            </div>
          </div>

          <div className="mt-2 space-y-1 rounded-md border border-zinc-800/90 bg-zinc-950/90 px-2.5 py-2 font-mono text-[11px] leading-snug">
            <div className="text-red-300">
              <span className="font-semibold text-red-400">WHY:</span> Upstream server timed out
              after 5000ms (Connection Refused)
            </div>
            <div className="text-amber-200/90">
              <span className="font-semibold text-amber-400">FIX:</span> Check upstream service
              health or increase gateway timeout config.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
