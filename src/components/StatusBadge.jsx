const METHOD_STYLES = {
  GET: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  POST: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  PUT: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  PATCH: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
  DELETE: 'border-red-500/30 bg-red-500/10 text-red-300',
}

export function MethodBadge({ method }) {
  const upper = String(method || 'GET').toUpperCase()
  const style = METHOD_STYLES[upper] || 'border-zinc-700 bg-zinc-800 text-zinc-300'

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${style}`}
    >
      {upper}
    </span>
  )
}

export function HealthBadge({ status }) {
  const upper = String(status || '').toUpperCase()

  if (
    upper === 'UP' ||
    upper === 'HEALTHY' ||
    upper === 'OK' ||
    upper === 'SUCCESS' ||
    upper === 'SUCCEEDED' ||
    upper === 'RESOLVED' ||
    upper === 'RESOLVE'
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        {upper}
      </span>
    )
  }

  if (
    upper === 'DOWN' ||
    upper === 'OPEN' ||
    upper === 'ERROR' ||
    upper === 'FAILED' ||
    upper === 'FAIL' ||
    upper === 'UNHEALTHY' ||
    upper === 'TIMEOUT'
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-xs font-medium text-red-300">
        <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
        {upper}
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-600/60 bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-300">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      {upper || 'UNKNOWN'}
    </span>
  )
}
