import { Globe, Plus, RefreshCw, Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../api/axios'
import ApiFormModal from '../components/ApiFormModal'
import AppLayout from '../components/AppLayout'
import BackButton from '../components/BackButton'
import ConfirmDialog from '../components/ConfirmDialog'
import FormAlert from '../components/FormAlert'
import MonitoredApisTable from '../components/MonitoredApisTable'
import { useAuth } from '../context/AuthContext'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { useApiStatusToggle } from '../hooks/useApiStatusToggle'
import { useAutoRefresh } from '../hooks/useAutoRefresh'
import {
  extractApiMessage,
  findArrayInPayload,
  getApiId,
  isApiActive,
  unwrapPayload,
} from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'

const METHODS = ['ALL', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE']

export default function MonitoringApisPage() {
  const { role } = useAuth()
  const { accent, cardSurfaceClass } = useUiPreferences()
  const isAdmin = role === 'ADMIN'

  const [apis, setApis] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Search & filters
  const [searchQuery, setSearchQuery] = useState('')
  const [methodFilter, setMethodFilter] = useState('ALL')
  const [activeFilter, setActiveFilter] = useState('ALL')

  // Modals & delete state
  const [modalState, setModalState] = useState({ open: false, mode: 'add', api: null })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchApis = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/checklog/user/apis')
      const payload = unwrapPayload(response)
      const list = Array.isArray(payload) ? payload : findArrayInPayload(payload)
      setApis(list)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load monitored APIs.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchApis()
  }, [fetchApis])

  useAutoRefresh(fetchApis)

  const { togglingId, toggleStatus } = useApiStatusToggle({
    onSuccess: async (msg) => {
      setError('')
      setSuccessMsg(msg)
      await fetchApis()
    },
    onError: (msg) => {
      setSuccessMsg('')
      setError(msg)
    },
  })

  const filteredApis = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return apis.filter((item) => {
      const name = String(item.apiName || '').toLowerCase()
      const url = String(item.url || '').toLowerCase()
      const method = String(item.method || '').toUpperCase()
      const active = isApiActive(item)

      if (q && !name.includes(q) && !url.includes(q)) return false
      if (methodFilter !== 'ALL' && method !== methodFilter) return false
      if (activeFilter === 'ACTIVE' && !active) return false
      if (activeFilter === 'INACTIVE' && active) return false
      return true
    })
  }, [apis, searchQuery, methodFilter, activeFilter])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    const apiId = getApiId(deleteTarget)
    if (apiId === null || apiId === undefined) return

    setDeleting(true)
    setError('')
    setSuccessMsg('')

    try {
      const response = await api.delete(`/checklog/deleteApi/${apiId}`)
      setApis((prev) => prev.filter((item) => getApiId(item) !== apiId))
      setSuccessMsg(extractApiMessage(response, 'API deleted successfully.'))
      setDeleteTarget(null)
      await fetchApis()
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete API.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <AppLayout
      title={isAdmin ? 'My Monitored APIs' : 'Monitoring APIs'}
      actions={
        <>
          <div className="flex flex-wrap items-center gap-2.5">
            <BackButton fallbackTo={isAdmin ? '/admin/dashboard' : '/user/dashboard'} />
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or URL..."
                className={`w-full rounded-lg border border-slate-700 bg-slate-900/90 py-1.5 pr-3 pl-9 text-xs text-slate-100 placeholder:text-slate-400 transition focus:ring-2 focus:outline-none sm:w-64 ${accent.focusBorder} ${accent.focusRing}`}
              />
            </div>

            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              aria-label="Filter by HTTP method"
              className="rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-200 focus:outline-none"
            >
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {m === 'ALL' ? 'All Methods' : m}
                </option>
              ))}
            </select>

            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              aria-label="Filter by active status"
              className="rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-200 focus:outline-none"
            >
              <option value="ALL">All States</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Paused</option>
            </select>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={fetchApis}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setModalState({ open: true, mode: 'add', api: null })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition ${accent.bg} ${accent.bgHover} ${accent.shadow}`}
            >
              <Plus className="h-3.5 w-3.5" />
              Add API
            </button>
          </div>
        </>
      }
    >
      <div className="space-y-4">
        <FormAlert type="error" message={error} onDismiss={() => setError('')} />
        <FormAlert type="success" message={successMsg} onDismiss={() => setSuccessMsg('')} />

        {loading && apis.length === 0 ? (
          <div className={`${cardSurfaceClass} rounded-xl p-10 text-center text-sm text-zinc-400`}>
            Loading monitored APIs...
          </div>
        ) : filteredApis.length === 0 ? (
          <div className={`${cardSurfaceClass} rounded-xl p-10 text-center`}>
            <Globe className="mx-auto h-8 w-8 text-zinc-600" />
            <p className="mt-3 text-sm font-medium text-zinc-300">
              {apis.length === 0 ? 'No monitored APIs found' : 'No matching APIs found'}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {apis.length === 0
                ? 'Add your first endpoint to start monitoring availability and latency.'
                : 'Try adjusting your search query or filters.'}
            </p>
            {apis.length === 0 && (
              <button
                type="button"
                onClick={() => setModalState({ open: true, mode: 'add', api: null })}
                className={`mt-4 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-white ${accent.bg} ${accent.bgHover}`}
              >
                <Plus className="h-3.5 w-3.5" />
                Add API
              </button>
            )}
          </div>
        ) : (
          <MonitoredApisTable
            apis={filteredApis}
            togglingId={togglingId}
            onToggleStatus={toggleStatus}
            onEdit={(item) => setModalState({ open: true, mode: 'edit', api: item })}
            onDelete={(item) => setDeleteTarget(item)}
            forceCardGrid
          />
        )}
      </div>

      <ApiFormModal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialApi={modalState.api}
        onClose={() => setModalState({ open: false, mode: 'add', api: null })}
        onSuccess={(msg) => {
          setSuccessMsg(msg)
          fetchApis()
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Monitored API"
        message={`Are you sure you want to delete "${deleteTarget?.apiName || 'this API'}"? This action cannot be undone.`}
        confirmLabel="Delete API"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppLayout>
  )
}
