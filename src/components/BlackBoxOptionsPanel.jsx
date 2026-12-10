import { ChevronDown, ChevronRight, Sliders, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

const METHOD_BLACK_BOX_META = {
  GET: {
    headersPlaceholder: '{"Authorization": "Bearer paste_your_token_here"}',
    bodyDisabled: true,
    bodyPlaceholder: '',
    bodyHint: 'GET requests do not send a request body.',
    expectedStatusPlaceholder: '200 (default: any 2xx)',
  },
  POST: {
    headersPlaceholder:
      '{"Content-Type": "application/json", "Authorization": "Bearer optional_token"}',
    bodyDisabled: false,
    bodyPlaceholder:
      '{\n  "email": "user@example.com",\n  "password": "Password@123",\n  "role": "USER",\n  "isActive": true\n}',
    bodyHint: 'Paste raw JSON payload to send with POST request',
    expectedStatusPlaceholder: '201 or 200',
  },
  PUT: {
    headersPlaceholder:
      '{"Content-Type": "application/json", "Authorization": "Bearer your_token"}',
    bodyDisabled: false,
    bodyPlaceholder:
      '{\n  "email": "user@example.com",\n  "password": "Password@123",\n  "role": "USER",\n  "isActive": true\n}',
    bodyHint: 'Paste JSON fields to update',
    expectedStatusPlaceholder: '200',
  },
  PATCH: {
    headersPlaceholder:
      '{"Content-Type": "application/json", "Authorization": "Bearer your_token"}',
    bodyDisabled: false,
    bodyPlaceholder:
      '{\n  "email": "user@example.com",\n  "password": "Password@123",\n  "role": "USER",\n  "isActive": true\n}',
    bodyHint: 'Paste JSON fields to update',
    expectedStatusPlaceholder: '200',
  },
  DELETE: {
    headersPlaceholder: '{"Authorization": "Bearer your_token"}',
    bodyDisabled: true,
    bodyPlaceholder: '',
    bodyHint: 'DELETE requests usually do not require a body.',
    expectedStatusPlaceholder: '204 or 200',
  },
}

const HEADER_PRESETS = [
  {
    id: 'json',
    label: 'JSON',
    headers: { 'Content-Type': 'application/json' },
    sampleBody:
      '{\n  "email": "user@example.com",\n  "password": "Password@123",\n  "role": "USER",\n  "isActive": true\n}',
    bodyHint: 'JSON body matching Content-Type: application/json',
  },
  {
    id: 'bearer',
    label: 'Bearer Auth',
    headers: { Authorization: 'Bearer paste_your_token_here' },
    sampleBody:
      '{\n  "action": "verify",\n  "tokenType": "Bearer",\n  "scope": "read:profile",\n  "status": "active"\n}',
    bodyHint: 'Protected JSON payload with Bearer token authentication',
  },
  {
    id: 'json_bearer',
    label: 'JSON + Bearer',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer paste_your_token_here',
    },
    sampleBody:
      '{\n  "email": "user@example.com",\n  "password": "Password@123",\n  "device": "web",\n  "rememberMe": true\n}',
    bodyHint: 'Authenticated JSON payload with Content-Type & Bearer token',
  },
  {
    id: 'api_key',
    label: 'API Key',
    headers: { 'X-API-Key': 'your_api_key_here' },
    sampleBody:
      '{\n  "clientId": "devpulse-client",\n  "environment": "production",\n  "event": "health_ping",\n  "version": "v1"\n}',
    bodyHint: 'Protected JSON payload for X-API-Key authenticated endpoints',
  },
  {
    id: 'form_data',
    label: 'Form Data',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    sampleBody:
      'email=user@example.com&password=Password@123&grant_type=password&scope=all',
    bodyHint: 'URL-encoded key=value pairs separated by &',
  },
  {
    id: 'clear',
    label: 'Clear',
    headers: null,
  },
]

const PRESET_SAMPLE_BODIES = new Set(
  HEADER_PRESETS.filter((p) => p.sampleBody).map((p) => p.sampleBody.trim())
)

export function getBlackBoxMeta(method) {
  const upper = String(method || 'GET').toUpperCase()
  return METHOD_BLACK_BOX_META[upper] || METHOD_BLACK_BOX_META.GET
}

export function formatHeadersForInput(headers) {
  if (!headers || typeof headers !== 'object' || Array.isArray(headers)) return ''
  if (Object.keys(headers).length === 0) return ''
  try {
    return JSON.stringify(headers, null, 2)
  } catch {
    return ''
  }
}

export function buildBlackBoxPayload({ method, headersText, requestBody, expectedStatusCode }) {
  const meta = getBlackBoxMeta(method)
  const payload = {}

  const trimmedHeaders = typeof headersText === 'string' ? headersText.trim() : ''
  if (trimmedHeaders) {
    let parsed
    try {
      parsed = JSON.parse(trimmedHeaders)
    } catch {
      return {
        error:
          'Headers must be valid JSON (e.g. {"Authorization": "Bearer your_token_here"}).',
      }
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        error: 'Headers must be a JSON object of key/value string pairs.',
      }
    }

    const normalizedHeaders = {}
    for (const [k, v] of Object.entries(parsed)) {
      if (v !== undefined && v !== null) {
        normalizedHeaders[String(k)] = typeof v === 'string' ? v : JSON.stringify(v)
      }
    }

    if (Object.keys(normalizedHeaders).length > 0) {
      payload.headers = normalizedHeaders
    }
  }

  const trimmedBody = typeof requestBody === 'string' ? requestBody.trim() : ''
  if (!meta.bodyDisabled && trimmedBody) {
    payload.requestBody = requestBody
  }

  const trimmedStatus =
    expectedStatusCode !== undefined && expectedStatusCode !== null
      ? String(expectedStatusCode).trim()
      : ''
  if (trimmedStatus) {
    const code = Number(trimmedStatus)
    if (!Number.isInteger(code) || code < 100 || code > 599) {
      return {
        error: 'Expected Status Code must be an integer between 100 and 599.',
      }
    }
    payload.expectedStatusCode = code
  }

  return { payload, error: null }
}

function detectMatchingPresetId(headersText) {
  const trimmed = String(headersText || '').trim()
  if (!trimmed) return null
  try {
    const parsed = JSON.parse(trimmed)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    const keys = Object.keys(parsed)
    const ct = String(parsed['Content-Type'] || '').toLowerCase()
    const hasAuth = Boolean(parsed.Authorization)
    const hasApiKey = Boolean(parsed['X-API-Key'])

    if (keys.length === 1 && ct.includes('application/x-www-form-urlencoded')) return 'form_data'
    if (keys.length === 2 && ct.includes('application/json') && hasAuth) return 'json_bearer'
    if (keys.length === 1 && ct.includes('application/json')) return 'json'
    if (keys.length === 1 && hasAuth) return 'bearer'
    if (keys.length === 1 && hasApiKey) return 'api_key'
  } catch {
    return null
  }
  return null
}

export default function BlackBoxOptionsPanel({
  method = 'GET',
  headersText,
  onHeadersChange,
  requestBody,
  onRequestBodyChange,
  expectedStatusCode,
  onExpectedStatusCodeChange,
  hasInitialValues = false,
  idPrefix = 'bb',
  headersError = '',
}) {
  const upperMethod = String(method || 'GET').toUpperCase()
  const meta = getBlackBoxMeta(upperMethod)
  const supportsBody = !meta.bodyDisabled

  const [expanded, setExpanded] = useState(supportsBody || hasInitialValues)
  const [selectedPresetId, setSelectedPresetId] = useState(null)

  useEffect(() => {
    if (supportsBody || hasInitialValues) {
      setExpanded(true)
    }
  }, [supportsBody, hasInitialValues])

  const activePresetId = useMemo(() => {
    const detected = detectMatchingPresetId(headersText)
    return detected || selectedPresetId
  }, [headersText, selectedPresetId])

  const activePreset = useMemo(
    () => HEADER_PRESETS.find((p) => p.id === activePresetId && p.id !== 'clear') || null,
    [activePresetId]
  )

  const dynamicBodyPlaceholder =
    supportsBody && activePreset?.sampleBody ? activePreset.sampleBody : meta.bodyPlaceholder

  const dynamicBodyHint =
    supportsBody && activePreset?.bodyHint ? activePreset.bodyHint : meta.bodyHint

  const dynamicSampleValue =
    supportsBody && activePreset?.sampleBody ? activePreset.sampleBody : meta.bodyPlaceholder

  const handleApplyPreset = (preset) => {
    const trimmedBody = String(requestBody || '').trim()
    const canReplaceBody = !trimmedBody || PRESET_SAMPLE_BODIES.has(trimmedBody)

    if (preset.id === 'clear') {
      setSelectedPresetId(null)
      onHeadersChange('')
      if (canReplaceBody || trimmedBody) {
        onRequestBodyChange('')
      }
      return
    }

    // Exclusive replacement (no merging with previous headers)
    setSelectedPresetId(preset.id)
    onHeadersChange(JSON.stringify(preset.headers, null, 2))

    if (supportsBody && preset.sampleBody && canReplaceBody) {
      onRequestBodyChange(preset.sampleBody)
    }
  }

  const configuredCount =
    (String(headersText || '').trim() ? 1 : 0) +
    (supportsBody && String(requestBody || '').trim() ? 1 : 0) +
    (String(expectedStatusCode ?? '').trim() ? 1 : 0)

  const isBodyEmpty = !String(requestBody || '').trim()

  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-950/75">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition hover:bg-slate-900/70"
      >
        <div className="flex min-w-0 items-center gap-2">
          {expanded ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
          )}
          <Sliders className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
          <span className="truncate text-xs font-semibold text-slate-200">
            Black-Box Options (Headers, Body, Expected Status)
          </span>
        </div>

        <span className="shrink-0 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-[10px] font-medium text-slate-300">
          {configuredCount > 0 ? `${configuredCount} set` : 'Optional'}
        </span>
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-slate-800 px-4 py-4">
          {/* Headers JSON + Exclusive Clickable Presets */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={`${idPrefix}-headers`}
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-200"
              >
                Headers (JSON)
              </label>
              <span className="text-[11px] text-slate-400">
                Click a preset to replace headers cleanly
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {HEADER_PRESETS.map((preset) => {
                const isClear = preset.id === 'clear'
                const isActive = !isClear && activePresetId === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-all duration-200 ${
                      isClear
                        ? 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-rose-400/70 hover:bg-rose-500/10 hover:text-white hover:shadow-[0_0_16px_-3px_rgba(244,63,94,0.45)]'
                        : isActive
                          ? 'border-emerald-400/80 bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/50 shadow-[0_0_16px_-3px_rgba(16,185,129,0.45)]'
                          : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:border-emerald-400/80 hover:bg-emerald-500/10 hover:text-white hover:shadow-[0_0_16px_-3px_rgba(16,185,129,0.45)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>

            <textarea
              id={`${idPrefix}-headers`}
              rows={4}
              value={headersText}
              onChange={(e) => {
                if (!e.target.value.trim()) setSelectedPresetId(null)
                onHeadersChange(e.target.value)
              }}
              placeholder={meta.headersPlaceholder}
              spellCheck={false}
              className={`min-h-[110px] w-full rounded-lg border bg-slate-950/90 p-3.5 font-mono text-xs leading-relaxed text-slate-100 placeholder:text-slate-400 transition focus:ring-2 focus:outline-none ${
                headersError
                  ? 'border-red-500/70 focus:border-red-400 focus:ring-red-500/20'
                  : 'border-slate-700 focus:border-emerald-400/80 focus:ring-emerald-500/20'
              }`}
            />
            {headersError && <p className="text-xs text-red-400">{headersError}</p>}
          </div>

          {/* Request Body + Dynamic Sync */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={`${idPrefix}-body`}
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-200"
              >
                Request Body
              </label>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">{dynamicBodyHint}</span>
                {supportsBody && isBodyEmpty && dynamicSampleValue && (
                  <button
                    type="button"
                    onClick={() => onRequestBodyChange(dynamicSampleValue)}
                    className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                  >
                    <Sparkles className="h-3 w-3" />
                    Use Sample
                  </button>
                )}
              </div>
            </div>

            {meta.bodyDisabled ? (
              <div
                id={`${idPrefix}-body`}
                className="rounded-lg border border-dashed border-slate-700/80 bg-slate-900/50 px-3.5 py-2.5 text-xs text-slate-400"
              >
                {meta.bodyHint}
              </div>
            ) : (
              <textarea
                id={`${idPrefix}-body`}
                rows={6}
                value={requestBody}
                onChange={(e) => onRequestBodyChange(e.target.value)}
                placeholder={dynamicBodyPlaceholder}
                spellCheck={false}
                className="min-h-[155px] w-full rounded-lg border border-slate-700 bg-slate-950/90 p-3.5 font-mono text-xs leading-relaxed text-slate-100 placeholder:text-slate-400 transition focus:border-emerald-400/80 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
            )}
          </div>

          {/* Expected Status Code */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={`${idPrefix}-expected-status`}
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-200"
              >
                Expected Status Code
              </label>
              <span className="text-[11px] text-slate-400">
                Leave blank to treat any 2xx response as UP
              </span>
            </div>
            <input
              id={`${idPrefix}-expected-status`}
              type="number"
              min={100}
              max={599}
              step={1}
              value={expectedStatusCode}
              onChange={(e) => onExpectedStatusCodeChange(e.target.value)}
              placeholder={meta.expectedStatusPlaceholder}
              className="w-full rounded-lg border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-400 transition focus:border-emerald-400/80 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  )
}
