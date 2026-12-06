import { ExternalLink, RefreshCw, Search, Shield, User, Users } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import AppLayout from '../components/AppLayout'
import BackButton from '../components/BackButton'
import ConfirmDialog from '../components/ConfirmDialog'
import FormAlert from '../components/FormAlert'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { extractApiMessage, findArrayInPayload, unwrapPayload } from '../utils/apiHelpers'
import { extractErrorMessage, normalizeRole } from '../utils/auth'

export function getUserId(user) {
  if (!user || typeof user !== 'object') return null
  return user.Id ?? user.id ?? user.userId ?? null
}

export function getUserStatusValue(user) {
  if (!user || typeof user !== 'object') return 'ACTIVATE'
  const raw = user.userStatus ?? user.status

  if (typeof raw === 'string') {
    const upper = raw.trim().toUpperCase()
    if (
      upper === 'DEACTIVATE' ||
      upper === 'DEACTIVATED' ||
      upper === 'INACTIVE' ||
      upper === 'DISABLED' ||
      upper === 'FALSE'
    ) {
      return 'DEACTIVATE'
    }
    if (
      upper === 'ACTIVATE' ||
      upper === 'ACTIVE' ||
      upper === 'ENABLED' ||
      upper === 'TRUE'
    ) {
      return 'ACTIVATE'
    }
  }

  if (typeof user.active === 'boolean') return user.active ? 'ACTIVATE' : 'DEACTIVATE'
  if (typeof user.isActive === 'boolean') return user.isActive ? 'ACTIVATE' : 'DEACTIVATE'
  if (typeof user.enabled === 'boolean') return user.enabled ? 'ACTIVATE' : 'DEACTIVATE'
  if (typeof user.status === 'boolean') return user.status ? 'ACTIVATE' : 'DEACTIVATE'
  return 'ACTIVATE'
}

export function isUserEnabled(user) {
  return getUserStatusValue(user) === 'ACTIVATE'
}

export default function AdminUsersPage() {
  const navigate = useNavigate()
  const { accent, isCompact, cardSurfaceClass } = useUiPreferences()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  // Status Change Confirmation
  const [toggleTarget, setToggleTarget] = useState(null)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/checklog/admin/getAllUsers')
      const payload = unwrapPayload(response)
      const list = Array.isArray(payload) ? payload : findArrayInPayload(payload, ['users', 'items', 'data'])
      setUsers(list)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load users.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return users.filter((u) => {
      const currentStatus = getUserStatusValue(u)
      if (statusFilter !== 'ALL' && currentStatus !== statusFilter) return false

      if (q) {
        const haystack = [u.name, u.email, u.role]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [users, searchQuery, statusFilter])

  const handleConfirmStatusChange = async () => {
    if (!toggleTarget) return
    const { user, nextStatus } = toggleTarget
    const userId = getUserId(user)
    if (userId === null || userId === undefined) return

    setUpdatingStatus(true)
    setError('')
    setSuccessMsg('')

    try {
      const response = await api.patch(`/checklog/admin/userStatus/${userId}/${nextStatus}`, null, {
        params: { status: nextStatus },
      })
      setUsers((prev) =>
        prev.map((item) =>
          getUserId(item) === userId
            ? { ...item, userStatus: nextStatus, status: nextStatus }
            : item
        )
      )
      setSuccessMsg(
        extractApiMessage(
          response,
          `User ${nextStatus === 'ACTIVATE' ? 'activated' : 'deactivated'} successfully.`
        )
      )
      setToggleTarget(null)
      await fetchUsers()
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update user status.'))
    } finally {
      setUpdatingStatus(false)
    }
  }

  const cellPy = isCompact ? 'py-2.5' : 'py-3.5'

  return (
    <AppLayout
      title="User Management"
      subtitle="View registered accounts, inspect usage, and control account status"
      actions={
        <>
          <div className="flex flex-wrap items-center gap-2.5">
            <BackButton fallbackTo="/admin/dashboard" />
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, email, role..."
                className={`dp-surface w-full sm:w-64 rounded-lg border py-1.5 pr-3 pl-9 text-xs text-zinc-100 placeholder-zinc-500 focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter users by status"
              className="dp-surface rounded-lg border px-3 py-1.5 text-xs text-zinc-200 focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVATE">Active</option>
              <option value="DEACTIVATE">Inactive</option>
            </select>
          </div>

          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="dp-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-slate-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <FormAlert type="error" message={error} onDismiss={() => setError('')} />
        <FormAlert type="success" message={successMsg} onDismiss={() => setSuccessMsg('')} />

        <div className={`${cardSurfaceClass} overflow-hidden rounded-xl`}>
          {loading && users.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-400">Loading users...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-10 text-center">
              <Users className="mx-auto h-8 w-8 text-zinc-600" />
              <p className="mt-3 text-sm font-medium text-zinc-300">No users found</p>
              <p className="mt-1 text-xs text-zinc-500">
                Try adjusting your search query or status filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="dp-border border-b bg-slate-950/60 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredUsers.map((u, idx) => {
                    const userId = getUserId(u)
                    const hasValidId = userId !== null && userId !== undefined
                    const enabled = isUserEnabled(u)
                    const userRole = normalizeRole(u.role) || 'USER'
                    const isAdmin = userRole === 'ADMIN'
                    const nextStatus = enabled ? 'DEACTIVATE' : 'ACTIVATE'

                    return (
                      <tr
                        key={hasValidId ? userId : idx}
                        onClick={() => hasValidId && navigate(`/admin/users/${userId}`)}
                        className="cursor-pointer transition hover:bg-slate-800/40"
                      >
                        <td className={`px-4 ${cellPy}`}>
                          <div className="font-medium text-zinc-100">
                            {u.name || u.email || 'Unnamed User'}
                          </div>
                        </td>
                        <td className={`px-4 text-xs text-zinc-300 ${cellPy}`}>
                          {u.email || '—'}
                        </td>
                        <td className={`px-4 ${cellPy}`}>
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
                              isAdmin
                                ? `${accent.softBg} ${accent.text}`
                                : 'bg-slate-800 text-zinc-300'
                            }`}
                          >
                            {isAdmin ? <Shield className="h-3 w-3" /> : <User className="h-3 w-3" />}
                            {userRole}
                          </span>
                        </td>
                        <td className={`px-4 ${cellPy}`}>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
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
                        </td>
                        <td
                          className={`px-4 text-right ${cellPy}`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={!hasValidId}
                              onClick={() => setToggleTarget({ user: u, nextStatus })}
                              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition disabled:opacity-50 ${
                                enabled
                                  ? 'border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20'
                                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                              }`}
                            >
                              {enabled ? 'Deactivate' : 'Activate'}
                            </button>

                            <button
                              type="button"
                              disabled={!hasValidId}
                              onClick={() => hasValidId && navigate(`/admin/users/${userId}`)}
                              title="View User Details"
                              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-slate-800 hover:text-zinc-100"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(toggleTarget)}
        title={
          toggleTarget?.nextStatus === 'ACTIVATE' ? 'Activate User Account' : 'Deactivate User Account'
        }
        message={`Are you sure you want to ${
          toggleTarget?.nextStatus === 'ACTIVATE' ? 'activate' : 'deactivate'
        } "${toggleTarget?.user?.email || toggleTarget?.user?.name || 'this user'}"?`}
        confirmLabel={toggleTarget?.nextStatus === 'ACTIVATE' ? 'Activate' : 'Deactivate'}
        loading={updatingStatus}
        onConfirm={handleConfirmStatusChange}
        onCancel={() => setToggleTarget(null)}
      />
    </AppLayout>
  )
}
