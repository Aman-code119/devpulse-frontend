import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import api from '../api/axios'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { extractApiMessage, getApiId } from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'
import FormAlert from './FormAlert'

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

export default function ApiFormModal({ isOpen, mode = 'add', initialApi = null, onClose, onSuccess }) {
  const { accent } = useUiPreferences()

  const [form, setForm] = useState({
    apiName: '',
    url: '',
    method: 'GET',
    monitoringInterval: 60,
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setError('')
    if (mode === 'edit' && initialApi) {
      setForm({
        apiName: initialApi.apiName || '',
        url: initialApi.url || '',
        method: initialApi.method || 'GET',
        monitoringInterval:
          initialApi.monitoringInterval !== undefined && initialApi.monitoringInterval !== null
            ? Number(initialApi.monitoringInterval)
            : 60,
      })
    } else {
      setForm({
        apiName: '',
        url: '',
        method: 'GET',
        monitoringInterval: 60,
      })
    }
  }, [isOpen, mode, initialApi])

  if (!isOpen) return null

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    const payload = {
      apiName: form.apiName.trim(),
      url: form.url.trim(),
      method: form.method,
      monitoringInterval: Number(form.monitoringInterval),
    }

    try {
      let response
      if (mode === 'edit') {
        const apiId = getApiId(initialApi)
        response = await api.patch(`/checklog/user/updateApi/${apiId}`, payload)
      } else {
        response = await api.post('/RequestForApi/addApi', payload)
      }

      const message = extractApiMessage(
        response,
        mode === 'edit' ? 'API updated successfully.' : 'API added for monitoring.'
      )
      onSuccess?.(message)
      onClose()
    } catch (err) {
      setError(
        extractErrorMessage(
          err,
          mode === 'edit' ? 'Failed to update monitored API.' : 'Failed to add monitored API.'
        )
      )
    } finally {
      setSubmitting(false)
    }
  }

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
        aria-labelledby="api-modal-title"
        className="dp-surface relative z-10 w-full max-w-lg rounded-2xl border shadow-2xl"
      >
        <div className="dp-border flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 id="api-modal-title" className="text-base font-semibold text-zinc-100">
              {mode === 'edit' ? 'Edit Monitored API' : 'Add New API'}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              {mode === 'edit'
                ? 'Update endpoint configuration and monitoring interval.'
                : 'Register an HTTP endpoint for automated health checks.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <FormAlert type="error" message={error} />

          <div className="space-y-1.5">
            <label
              htmlFor="apiName"
              className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
            >
              API Name
            </label>
            <input
              id="apiName"
              type="text"
              required
              minLength={1}
              value={form.apiName}
              onChange={(e) => setForm((prev) => ({ ...prev, apiName: e.target.value }))}
              placeholder="e.g. Payment Gateway Health"
              className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 transition focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="apiUrl"
              className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
            >
              Endpoint URL
            </label>
            <input
              id="apiUrl"
              type="url"
              required
              minLength={1}
              value={form.url}
              onChange={(e) => setForm((prev) => ({ ...prev, url: e.target.value }))}
              placeholder="https://api.example.com/health"
              className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 font-mono text-sm text-zinc-100 placeholder-zinc-500 transition focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="apiMethod"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                HTTP Method
              </label>
              <select
                id="apiMethod"
                required
                value={form.method}
                onChange={(e) => setForm((prev) => ({ ...prev, method: e.target.value }))}
                className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 transition focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
              >
                {HTTP_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="monitoringInterval"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Interval (seconds)
              </label>
              <input
                id="monitoringInterval"
                type="number"
                required
                min={1}
                step={1}
                value={form.monitoringInterval}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, monitoringInterval: e.target.value }))
                }
                className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 transition focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
              />
            </div>
          </div>

          <div className="dp-border flex items-center justify-end gap-2.5 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm transition focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${accent.bg} ${accent.bgHover} ${accent.shadow} ${accent.focusRing}`}
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === 'edit' ? 'Save Changes' : 'Add API'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
