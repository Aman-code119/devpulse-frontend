import { ArrowRight, KeyRound, Loader2, Lock, LogOut, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import DevPulseLogo from '../components/DevPulseLogo'
import FormAlert from '../components/FormAlert'
import FormInput from '../components/FormInput'
import { useAuth } from '../context/AuthContext'
import { extractApiMessage } from '../utils/apiHelpers'
import { extractErrorMessage, getDashboardPathByRole } from '../utils/auth'

export default function ForceChangePasswordPage() {
  const { user, role, completeForcedPasswordChange, logout } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.oldPassword || !form.newPassword || !form.confirmPassword) {
      setError('Please complete all password fields.')
      return
    }

    if (form.newPassword !== form.confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }

    setSubmitting(true)
    try {
      const response = await api.post('/Create/change-password', {
        currentPassword: form.oldPassword,
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      })

      setSuccess(
        extractApiMessage(
          response,
          'Permanent password updated successfully. Unlocking your dashboard...'
        )
      )
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
      completeForcedPasswordChange()
      navigate(getDashboardPathByRole(role), { replace: true })
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update password.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    navigate('/', { replace: true })
    await logout()
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#09090B] text-zinc-100 max-lg:overflow-y-auto lg:h-screen lg:overflow-hidden">
      <div
        aria-hidden="true"
        className="dp-grid-bg pointer-events-none fixed inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(245,158,11,0.14),rgba(16,185,129,0.06)_45%,transparent_72%)]"
      />

      {/* Non-dismissible Minimal Top Bar (Logout Only) */}
      <header className="fixed top-0 right-0 left-0 z-50 border-b border-zinc-800/80 bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <DevPulseLogo size="sm" />

          <div className="flex items-center gap-3">
            {user?.email && (
              <span className="hidden text-xs text-zinc-400 sm:inline">{user.email}</span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-100 disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              {loggingOut ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 pt-14 pb-4 sm:px-6 lg:pt-12 lg:pb-2">
        <div className="mb-3 text-center">
          <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            Security Action Required
          </div>
          <h1 className="text-lg font-semibold leading-tight tracking-tight text-zinc-50 sm:text-xl">
            Set Permanent Password
          </h1>
        </div>

        <div className="rounded-2xl bg-gradient-to-b from-amber-400/35 via-zinc-800/80 to-zinc-800/90 p-[1px] shadow-[0_24px_56px_-16px_rgba(0,0,0,0.85)]">
          <div className="rounded-[15px] bg-[#121215]/95 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-sm sm:p-5">
            <div className="mb-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-200">
              You are signed in with a temporary password. Set a new permanent password to unlock
              dashboard controls.
            </div>

            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-3">
              <FormAlert type="error" message={error} onDismiss={() => setError('')} />
              <FormAlert type="success" message={success} onDismiss={() => setSuccess('')} />

              <FormInput
                id="oldPassword"
                label="Current Temporary Password"
                type="password"
                value={form.oldPassword}
                onChange={(e) => setForm((prev) => ({ ...prev, oldPassword: e.target.value }))}
                placeholder="Enter temporary password"
                icon={KeyRound}
                autoComplete="current-password"
                required
              />

              <FormInput
                id="force-newPassword"
                label="New Password"
                type="password"
                value={form.newPassword}
                onChange={(e) => setForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                placeholder="Enter new permanent password"
                icon={Lock}
                autoComplete="new-password"
                required
              />

              <FormInput
                id="force-confirmPassword"
                label="Confirm New Password"
                type="password"
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
                placeholder="Confirm new permanent password"
                icon={Lock}
                autoComplete="new-password"
                required
              />

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-sm shadow-amber-500/20 transition hover:from-amber-400 hover:to-orange-400 focus:ring-2 focus:ring-amber-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  <>
                    Save Password &amp; Unlock Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
