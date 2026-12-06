import { Globe, RefreshCw, Shield, User, UserCircle } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import AppLayout from '../components/AppLayout'
import BackButton from '../components/BackButton'
import ConfirmDialog from '../components/ConfirmDialog'
import FormAlert from '../components/FormAlert'
import { HealthBadge, MethodBadge } from '../components/StatusBadge'
import { useUiPreferences } from '../context/UiPreferencesContext'
import {
  extractApiMessage,
  findArrayInPayload,
  formatDateTime,
  getApiId,
  unwrapPayload,
} from '../utils/apiHelpers'
import { extractErrorMessage, normalizeRole } from '../utils/auth'
import { isUserEnabled } from './AdminUsersPage'

export default function AdminUserDetailPage() {
  const { userId } = useParams()
  const { accent, isCompact, cardSurfaceClass } = useUiPreferences()

  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const fetchUserDetail = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get(`/checklog/admin/userDetail/${userId}`)
      const payload = unwrapPayload(response)
      setDetail(payload && typeof payload === 'object' ? payload : null)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load user details.'))
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchUserDetail()
  }, [fetchUserDetail])

  const userObj = detail?.user && typeof detail.user === 'object' ? detail.user : detail
  const enabled = isUserEnabled(userObj)
  const nextStatus = enabled ? 'DEACTIVATE' : 'ACTIVATE'
  const userRole = normalizeRole(userObj?.role) || 'USER'
  const isAdmin = userRole === 'ADMIN'
  const userApis = findArrayInPayload(detail)

  const handleConfirmToggle = async () => {
    setUpdatingStatus(true)
    setError('')
    setSuccessMsg('')

    try {
      const response = await api.patch(`/checklog/admin/userStatus/${userId}/${nextStatus}`, null, {
        params: { status: nextStatus },
      })
      setDetail((prev) => {
        if (!prev) return prev
        if (prev.user && typeof prev.user === 'object') {
          return { ...prev, user: { ...prev.user, userStatus: nextStatus, status: nextStatus } }
        }
        return { ...prev, userStatus: nextStatus, status: nextStatus }
      })
      setSuccessMsg(
        extractApiMessage(
          response,
          `User ${nextStatus === 'ACTIVATE' ? 'activated' : 'deactivated'} successfully.`
        )
      )
      setConfirmOpen(false)
      await fetchUserDetail()
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update user status.'))
    } finally {
      setUpdatingStatus(false)
    }
  }

  const cellPy = isCompact ? 'py-2.5' : 'py-3.5'

  return (
    <AppLayout
      title={userObj?.name || userObj?.email || 'User Details'}
      subtitle={userObj?.email || 'Account details and monitored endpoints'}
      actions={
        <>
          <BackButton fallbackTo="/admin/users" />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchUserDetail}
              disabled={loading}
              className="dp-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-slate-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {userObj && (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium transition ${
                  enabled
                    ? 'border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20'
                    : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                }`}
              >
                {enabled ? 'Deactivate User' : 'Activate User'}
              </button>
            )}
          </div>
        </>
      }
    >
      <div className="space-y-6">
        <FormAlert type="error" message={error} onDismiss={() => setError('')} />
        <FormAlert type="success" message={successMsg} onDismiss={() => setSuccessMsg('')} />

        {loading && !detail ? (
          <div className={`${cardSurfaceClass} rounded-xl p-8 text-center text-sm text-zinc-400`}>
            Loading user details...
          </div>
        ) : !userObj ? (
          <div className={`${cardSurfaceClass} rounded-xl p-8 text-center text-sm text-zinc-400`}>
            User details unavailable.
          </div>
        ) : (
          <>
            {/* Profile Summary Card */}
            <section className={`${cardSurfaceClass} rounded-2xl p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {userObj.profileImageUrl ? (
                    <img
                      src={userObj.profileImageUrl}
                      alt={userObj.name || 'Avatar'}
                      className="h-14 w-14 rounded-2xl border border-slate-700 object-cover"
                    />
                  ) : (
                    <div className="dp-surface-elevated flex h-14 w-14 items-center justify-center rounded-2xl border text-zinc-400">
                      <UserCircle className="h-7 w-7" />
                    </div>
                  )}

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-zinc-100">
                        {userObj.name || userObj.email || 'User Account'}
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
                          isAdmin ? `${accent.softBg} ${accent.text}` : 'bg-slate-800 text-zinc-300'
                        }`}
                      >
                        {isAdmin ? <Shield className="h-3 w-3" /> : <User className="h-3 w-3" />}
                        {userRole}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-zinc-400">{userObj.email || '—'}</p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                    enabled
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : 'border-red-500/30 bg-red-500/10 text-red-300'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      enabled ? 'bg-emerald-400' : 'bg-red-400'
                    }`}
                  />
                  {enabled ? 'Active' : 'Inactive'}
                </span>
              </div>

              {/* Additional scalar metadata fields returned by userDetail */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="dp-surface-elevated rounded-lg border p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                    Account Status
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-zinc-200">
                    {enabled ? 'ACTIVATE' : 'DEACTIVATE'}
                  </div>
                </div>

                {userObj.createdAt && (
                  <div className="dp-surface-elevated rounded-lg border p-3.5">
                    <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                      Created At
                    </div>
                    <div className="mt-1 text-xs font-medium text-zinc-200">
                      {formatDateTime(userObj.createdAt)}
                    </div>
                  </div>
                )}

                {detail?.totalApis !== undefined && (
                  <div className="dp-surface-elevated rounded-lg border p-3.5">
                    <div className="text-[11px] uppercase tracking-wider text-zinc-500">
                      Monitored APIs
                    </div>
                    <div className="mt-1 font-mono text-sm font-semibold text-zinc-200">
                      {detail.totalApis}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* User's Monitored APIs if returned by userDetail */}
            {userApis.length > 0 && (
              <section className={`${cardSurfaceClass} overflow-hidden rounded-xl`}>
                <div className="dp-border flex items-center gap-2 border-b px-5 py-3.5">
                  <Globe className={`h-4 w-4 ${accent.text}`} />
                  <h3 className="text-sm font-semibold text-zinc-100">
                    User Monitored APIs ({userApis.length})
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="dp-border border-b bg-slate-950/60 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                        <th className="px-4 py-3">API Name</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">URL</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {userApis.map((item, idx) => (
                        <tr key={getApiId(item) ?? idx} className="hover:bg-slate-800/30">
                          <td className={`px-4 font-medium text-zinc-100 ${cellPy}`}>
                            {item.apiName || 'Unnamed API'}
                          </td>
                          <td className={`px-4 ${cellPy}`}>
                            <MethodBadge method={item.method} />
                          </td>
                          <td className={`max-w-xs truncate px-4 font-mono text-xs text-zinc-400 ${cellPy}`}>
                            {item.url ? (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline"
                              >
                                {item.url}
                              </a>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className={`px-4 ${cellPy}`}>
                            <HealthBadge
                              status={
                                item.currentStatus ||
                                (typeof item.status === 'string' ? item.status : item.isActive ? 'ACTIVE' : 'INACTIVE')
                              }
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title={nextStatus === 'ACTIVATE' ? 'Activate User Account' : 'Deactivate User Account'}
        message={`Are you sure you want to ${
          nextStatus === 'ACTIVATE' ? 'activate' : 'deactivate'
        } "${userObj?.email || userObj?.name || 'this user'}"?`}
        confirmLabel={nextStatus === 'ACTIVATE' ? 'Activate' : 'Deactivate'}
        loading={updatingStatus}
        onConfirm={handleConfirmToggle}
        onCancel={() => setConfirmOpen(false)}
      />
    </AppLayout>
  )
}
