import {
  AlertCircle,
  FlaskConical,
  Lightbulb,
  Loader2,
  Play,
  X,
} from 'lucide-react'
import { useState } from 'react'
import api from '../api/axios'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { formatResponseTime, unwrapPayload } from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'
import FormAlert from './FormAlert'
import GoogleOAuthButton from './GoogleOAuthButton'
import { HealthBadge } from './StatusBadge'

const TRIAL_METHODS = ['GET', 'POST', 'PUT', 'DELETE']

export default function FreeTrialWidget({ isOpen, onClose }) {
  const { accent } = useUiPreferences()

  const [url, setUrl] = useState('')
  const [method, setMethod] = useState('GET')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [limitReached, setLimitReached] = useState(false)
  const [result, setResult] = useState(null)

  if (!isOpen) return null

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="trial-modal-title"
        className="dp-surface relative z-10 w-full max-w-xl rounded-2xl border shadow-2xl"
      >
        {/* Header */}
        <div className="dp-border flex items-center justify-between border-b px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${accent.softBg} ${accent.text}`}
            >
              <FlaskConical className="h-4 w-4" />
            </span>
            <div>
              <h2 id="trial-modal-title" className="text-base font-semibold text-zinc-100">
                Try Instant Check
              </h2>
              <p className="text-xs text-zinc-400">5 Free Checks — No Signup Required</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {checksUsed !== null && (
              <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-[11px] font-medium text-zinc-200">
                {checksUsed} / 5 used ({checksRemaining} left)
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close trial modal"
              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-slate-800 hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4 px-6 py-5">
          {limitReached && (
            <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
              <div className="flex items-start gap-2.5 text-sm text-amber-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  Free trial limit (5 checks) reached. Sign in to continue monitoring.
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium text-white ${accent.bg} ${accent.bgHover}`}
                >
                  Sign In
                </button>
                <div className="min-w-[180px] flex-1">
                  <GoogleOAuthButton compact />
                </div>
              </div>
            </div>
          )}

          <FormAlert type="error" message={error} />

          {/* Input Form */}
          <form onSubmit={handleRunCheck} className="space-y-3">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                aria-label="HTTP Method"
                className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 font-mono text-xs font-semibold text-zinc-100 focus:outline-none sm:w-28"
              >
                {TRIAL_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://api.example.com/health"
                className={`flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-zinc-100 placeholder-zinc-500 focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
              />

              <button
                type="submit"
                disabled={loading}
                className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${accent.bg} ${accent.bgHover} ${accent.shadow}`}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                {loading ? 'Checking...' : 'Run Check'}
              </button>
            </div>
          </form>

          {/* Live Check Result */}
          {result && (
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2.5">
                  <HealthBadge status={result.status} />
                  <span className="font-mono text-xs font-semibold text-zinc-200">
                    HTTP {result.statusCode ?? '—'}
                  </span>
                </div>
                <span className="font-mono text-xs text-zinc-400">
                  Response Time:{' '}
                  <strong className="text-zinc-200">
                    {formatResponseTime(result.responseTime)}
                  </strong>
                </span>
              </div>

              {(result.reason || result.suggestion) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-400">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Reason
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-zinc-200">
                      {result.reason || 'No failure reason.'}
                    </p>
                  </div>

                  <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
                      <Lightbulb className="h-3.5 w-3.5" />
                      Suggestion
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-zinc-200">
                      {result.suggestion || 'No suggestion needed.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
