import {
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  Lightbulb,
  Loader2,
  Play,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useUiPreferences } from '../context/UiPreferencesContext'
import {
  deriveMonitorHealthStatus,
  formatDiagnosticText,
  formatResponseTime,
  isFailureEntry,
  unwrapPayload,
} from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'
import FormAlert from './FormAlert'
import GoogleOAuthButton from './GoogleOAuthButton'
import { HealthBadge } from './StatusBadge'

const TRIAL_METHODS = ['GET', 'POST', 'PUT', 'DELETE']

export default function FreeTrialPanel({ onSignInClick, compactHeader = false, urlInputRef = null }) {
  const { accent } = useUiPreferences()

  const [url, setUrl] = useState('')
  const [method, setMethod] = useState('GET')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [limitReached, setLimitReached] = useState(false)
  const [result, setResult] = useState(null)

  const handleRunCheck = async (event) => {
    event.preventDefault()
    setError('')
    setLimitReached(false)
    setLoading(true)

    try {
      const response = await api.post('/api/trial/check', {
        url: url.trim(),
        method,
      })
      const payload = unwrapPayload(response)
      setResult(payload && typeof payload === 'object' ? payload : null)
    } catch (err) {
      if (err?.response?.status === 429) {
        setLimitReached(true)
        setError('')
      } else {
        setError(extractErrorMessage(err, 'Failed to execute instant check.'))
      }
    } finally {
      setLoading(false)
    }
  }

  const checksUsed =
    result?.checksUsed ??
    (result?.checksRemaining !== undefined && result?.checksRemaining !== null
      ? Math.max(0, 5 - Number(result.checksRemaining))
      : null)
  const checksRemaining =
    result?.checksRemaining ??
    (checksUsed !== null ? Math.max(0, 5 - Number(checksUsed)) : null)

  const derivedStatus = result ? deriveMonitorHealthStatus(result) : null
  const isFailure = result ? isFailureEntry(result) : false

  return (
    <div className="space-y-4">
      {!compactHeader && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <FlaskConical className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-zinc-100">
                Instant API Health Check
              </h3>
              <p className="text-xs text-zinc-400">
                Paste any public endpoint URL — 5 free checks, no signup required
              </p>
            </div>
          </div>

          <span className="rounded-full border border-zinc-800 bg-zinc-950/80 px-3 py-1 font-mono text-xs font-medium text-zinc-300">
            {checksUsed !== null
              ? `${checksUsed} / 5 used (${checksRemaining} left)`
              : '5 Free Checks Available'}
          </span>
        </div>
      )}

      {limitReached && (
        <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="flex items-start gap-2.5 text-sm text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>Free trial limit (5 checks) reached. Sign in to continue monitoring.</span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {onSignInClick ? (
              <button
                type="button"
                onClick={onSignInClick}
                className="rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition hover:from-emerald-400 hover:to-cyan-400"
              >
                Sign In
              </button>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition hover:from-emerald-400 hover:to-cyan-400"
              >
                Sign In
              </Link>
            )}
            <div className="min-w-[180px] flex-1">
              <GoogleOAuthButton compact />
            </div>
          </div>
        </div>
      )}

      <FormAlert type="error" message={error} onDismiss={() => setError('')} />

      {/* Input Form */}
      <form onSubmit={handleRunCheck} className="space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            aria-label="HTTP Method"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-3 font-mono text-xs font-semibold text-zinc-100 focus:border-emerald-500/60 focus:outline-none sm:w-28"
          >
            {TRIAL_METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <input
            ref={urlInputRef}
            id="instant-check-url"
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://api.github.com/zen"
            className={`flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 font-mono text-sm text-zinc-100 placeholder-zinc-500 focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
          />

          <button
            type="submit"
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {loading ? 'Checking...' : 'Run Check'}
          </button>
        </div>
      </form>

      {/* Live Check Result */}
      {result && (
        <div className="space-y-3.5 rounded-xl border border-zinc-800 bg-zinc-950/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
            <div className="flex items-center gap-2.5">
              <HealthBadge status={derivedStatus} />
              <span className="font-mono text-xs font-semibold text-zinc-200">
                HTTP {result.statusCode ?? '—'}
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs text-zinc-400">
              <span>
                Response Time:{' '}
                <strong className="text-zinc-100">
                  {formatResponseTime(result.responseTime)}
                </strong>
              </span>
              {compactHeader && checksUsed !== null && (
                <span className="rounded bg-zinc-900 px-2 py-0.5 text-[11px] text-zinc-300">
                  {checksUsed}/5 used
                </span>
              )}
            </div>
          </div>

          {(result.reason || result.suggestion) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div
                className={`rounded-lg border p-3.5 ${
                  isFailure
                    ? 'border-red-500/20 bg-red-500/5'
                    : 'border-emerald-500/20 bg-emerald-500/5'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                    isFailure ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {isFailure ? (
                    <AlertCircle className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {isFailure ? 'Reason' : 'Check Result'}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-zinc-200">
                  {formatDiagnosticText(result.reason) || 'No diagnostic reason.'}
                </p>
              </div>

              <div
                className={`rounded-lg border p-3.5 ${
                  isFailure
                    ? 'border-amber-500/20 bg-amber-500/5'
                    : 'border-zinc-800 bg-zinc-900/60'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
                    isFailure ? 'text-amber-400' : 'text-zinc-400'
                  }`}
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  Suggestion
                </div>
                <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-zinc-200">
                  {formatDiagnosticText(result.suggestion) || 'No suggestion needed.'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
