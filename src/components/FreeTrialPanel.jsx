import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  FlaskConical,
  Lightbulb,
  Loader2,
  Play,
  Terminal,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import {
  deriveMonitorHealthStatus,
  formatDiagnosticText,
  formatResponseTime,
  isFailureEntry,
  unwrapPayload,
} from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'
import BlackBoxOptionsPanel, { buildBlackBoxPayload } from './BlackBoxOptionsPanel'
import FormAlert from './FormAlert'
import GoogleOAuthButton from './GoogleOAuthButton'
import { HealthBadge } from './StatusBadge'

const TRIAL_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

function formatResponseBody(rawBody) {
  if (typeof rawBody !== 'string' || !rawBody.trim()) {
    return { text: '', isJson: false }
  }
  try {
    const parsed = JSON.parse(rawBody)
    return { text: JSON.stringify(parsed, null, 2), isJson: true }
  } catch {
    return { text: rawBody, isJson: false }
  }
}

export default function FreeTrialPanel({ onSignInClick, compactHeader = false, urlInputRef = null }) {
  const [url, setUrl] = useState('')
  const [method, setMethod] = useState('GET')
  const [headersText, setHeadersText] = useState('')
  const [requestBody, setRequestBody] = useState('')
  const [expectedStatusCode, setExpectedStatusCode] = useState('')
  const [headersError, setHeadersError] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [limitReached, setLimitReached] = useState(false)
  const [result, setResult] = useState(null)
  const [bodyExpanded, setBodyExpanded] = useState(true)
  const [copiedBody, setCopiedBody] = useState(false)

  useEffect(() => {
    if (!copiedBody) return undefined
    const timer = setTimeout(() => setCopiedBody(false), 2000)
    return () => clearTimeout(timer)
  }, [copiedBody])

  const formattedBody = useMemo(
    () => formatResponseBody(result?.responseBody),
    [result?.responseBody]
  )

  const handleRunCheck = async (event) => {
    event.preventDefault()
    setError('')
    setHeadersError('')
    setLimitReached(false)
    setCopiedBody(false)

    const { payload: blackBoxPayload, error: validationError } = buildBlackBoxPayload({
      method,
      headersText,
      requestBody,
      expectedStatusCode,
    })

    if (validationError) {
      if (validationError.toLowerCase().includes('header')) {
        setHeadersError(validationError)
      }
      setError(validationError)
      return
    }

    setLoading(true)

    try {
      const response = await api.post('/api/trial/check', {
        url: url.trim(),
        method,
        ...blackBoxPayload,
      })
      const payload = unwrapPayload(response)
      setResult(payload && typeof payload === 'object' ? payload : null)
      setBodyExpanded(true)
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

  const handleCopyBody = async () => {
    if (!formattedBody.text) return
    try {
      await navigator.clipboard.writeText(formattedBody.text)
      setCopiedBody(true)
    } catch {
      // Fallback copy for restricted clipboard contexts
      const textarea = document.createElement('textarea')
      textarea.value = formattedBody.text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      try {
        document.execCommand('copy')
        setCopiedBody(true)
      } catch {
        // ignore copy error
      }
      document.body.removeChild(textarea)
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
  const isNetworkError =
    result &&
    result.statusCode !== null &&
    result.statusCode !== undefined &&
    Number(result.statusCode) === 0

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
            className="rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-3 font-mono text-xs font-semibold text-slate-100 focus:border-emerald-400/80 focus:outline-none sm:w-28"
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
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-3 font-mono text-sm text-slate-100 placeholder:text-slate-400 focus:border-emerald-400/80 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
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

        <BlackBoxOptionsPanel
          idPrefix="trial-bb"
          method={method}
          headersText={headersText}
          onHeadersChange={(val) => {
            setHeadersError('')
            setHeadersText(val)
          }}
          requestBody={requestBody}
          onRequestBodyChange={setRequestBody}
          expectedStatusCode={expectedStatusCode}
          onExpectedStatusCodeChange={setExpectedStatusCode}
          headersError={headersError}
        />
      </form>

      {/* Live Check Result */}
      {result && (
        <div className="space-y-3.5 rounded-xl border border-zinc-800 bg-zinc-950/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
            <div className="flex items-center gap-2.5">
              <HealthBadge status={derivedStatus} />
              {isNetworkError ? (
                <span className="inline-flex items-center rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-rose-300">
                  NET ERR
                </span>
              ) : (
                <span className="font-mono text-xs font-semibold text-zinc-200">
                  HTTP {result.statusCode ?? '—'}
                </span>
              )}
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

              <div className="rounded-lg border border-amber-500/40 bg-amber-500/[0.07] p-3.5 shadow-[0_0_20px_-6px_rgba(245,158,11,0.25)]">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                  Suggestion
                </div>
                <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-slate-100">
                  {formatDiagnosticText(result.suggestion) || 'No suggestion needed.'}
                </p>
              </div>
            </div>
          )}

          {/* Postman-Style Response Body Preview */}
          {formattedBody.text && (
            <div className="overflow-hidden rounded-xl border border-zinc-800/90 bg-[#07090D]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 bg-zinc-950/80 px-3.5 py-2">
                <button
                  type="button"
                  onClick={() => setBodyExpanded((prev) => !prev)}
                  className="flex items-center gap-2 text-xs font-semibold text-zinc-200 transition hover:text-white"
                >
                  {bodyExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
                  )}
                  <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Response Body</span>
                  <span className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-400">
                    {formattedBody.isJson ? 'JSON' : 'TEXT'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyBody}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  {copiedBody ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span className="text-emerald-300">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-zinc-400" />
                      <span>Copy Response</span>
                    </>
                  )}
                </button>
              </div>

              {bodyExpanded && (
                <pre className="max-h-64 overflow-auto p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-emerald-200/90">
                  {formattedBody.text}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
