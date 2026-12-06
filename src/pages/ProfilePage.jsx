import { KeyRound, Loader2, Save, Shield, User, UserCircle } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import api from '../api/axios'
import AppLayout from '../components/AppLayout'
import BackButton from '../components/BackButton'
import FormAlert from '../components/FormAlert'
import { useAuth } from '../context/AuthContext'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { extractApiMessage, unwrapPayload } from '../utils/apiHelpers'
import { extractErrorMessage } from '../utils/auth'

export default function ProfilePage() {
  const { user, role } = useAuth()
  const { accent, cardSurfaceClass } = useUiPreferences()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  // UpdateUserProfilerequestDTO: { name, profileImageUrl }
  const [form, setForm] = useState({
    name: '',
    profileImageUrl: '',
  })
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')

  // changePasswordRequestDTO: { currentPassword, newPassword, confirmPassword }
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [savingPw, setSavingPw] = useState(false)
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState('')

  const fetchProfile = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await api.get('/Create/getProfile')
      const data = unwrapPayload(response)
      if (data && typeof data === 'object') {
        setProfile(data)
        setForm({
          name: data.name || '',
          profileImageUrl: data.profileImageUrl || '',
        })
      }
    } catch (err) {
      setLoadError(extractErrorMessage(err, 'Failed to load profile.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  const handleProfileSave = async (event) => {
    event.preventDefault()
    setProfileError('')
    setProfileSuccess('')
    setSavingProfile(true)

    try {
      const response = await api.patch('/Create/updateProfile', {
        name: form.name.trim(),
        profileImageUrl: form.profileImageUrl.trim(),
      })
      setProfileSuccess(extractApiMessage(response, 'Profile updated successfully.'))
      await fetchProfile()
    } catch (err) {
      setProfileError(extractErrorMessage(err, 'Failed to update profile.'))
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordSave = async (event) => {
    event.preventDefault()
    setPwError('')
    setPwSuccess('')

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('New password and confirm password do not match.')
      return
    }

    setSavingPw(true)
    try {
      const response = await api.patch('/Create/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
        confirmPassword: pwForm.confirmPassword,
      })
      setPwSuccess(extractApiMessage(response, 'Password changed successfully.'))
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPwError(extractErrorMessage(err, 'Failed to change password.'))
    } finally {
      setSavingPw(false)
    }
  }

  const displayEmail = profile?.email || user?.email || '—'
  const displayRole = profile?.role || role || 'USER'
  const isAdmin = String(displayRole).toUpperCase().includes('ADMIN')

  return (
    <AppLayout
      title="Profile"
      subtitle="Manage your account details and security settings"
      actions={<BackButton />}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <FormAlert type="error" message={loadError} onDismiss={() => setLoadError('')} />

        {/* Profile Overview Card */}
        <section className={`${cardSurfaceClass} flex flex-wrap items-center gap-4 rounded-2xl p-6`}>
          {form.profileImageUrl ? (
            <img
              src={form.profileImageUrl}
              alt={form.name || 'Profile avatar'}
              className="h-16 w-16 rounded-2xl border border-zinc-700 object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-400">
              <UserCircle className="h-8 w-8" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="truncate text-lg font-semibold text-zinc-100">
                {loading && !profile ? 'Loading...' : profile?.name || form.name || 'DevPulse User'}
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
                  isAdmin ? `${accent.softBg} ${accent.text}` : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                {isAdmin ? <Shield className="h-3 w-3" /> : <User className="h-3 w-3" />}
                {displayRole}
              </span>
            </div>
            <p className="mt-0.5 truncate text-sm text-zinc-400">{displayEmail}</p>
          </div>
        </section>

        {/* Edit Profile Form */}
        <section className={`${cardSurfaceClass} rounded-2xl p-6`}>
          <h3 className="text-sm font-semibold text-zinc-100">Profile Information</h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            Update your display name and profile image URL.
          </p>

          <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
            <FormAlert type="error" message={profileError} onDismiss={() => setProfileError('')} />
            <FormAlert type="success" message={profileSuccess} onDismiss={() => setProfileSuccess('')} />

            <div className="space-y-1.5">
              <label
                htmlFor="profile-email"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={displayEmail}
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-zinc-800 bg-zinc-950/60 px-3.5 py-2.5 text-sm text-zinc-400"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-name"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Your full name"
                className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 transition focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-image-url"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Profile Image URL
              </label>
              <input
                id="profile-image-url"
                type="url"
                value={form.profileImageUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, profileImageUrl: e.target.value }))
                }
                placeholder="https://example.com/avatar.png"
                className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 transition focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingProfile || loading}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${accent.bg} ${accent.bgHover} ${accent.shadow}`}
              >
                {savingProfile ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Profile
              </button>
            </div>
          </form>
        </section>

        {/* Change Password Section */}
        <section className={`${cardSurfaceClass} rounded-2xl p-6`}>
          <div className="flex items-center gap-2">
            <KeyRound className={`h-4 w-4 ${accent.text}`} />
            <h3 className="text-sm font-semibold text-zinc-100">Change Password</h3>
          </div>
          <p className="mt-0.5 text-xs text-zinc-400">
            Update your account password using your current credentials.
          </p>

          <form onSubmit={handlePasswordSave} className="mt-5 space-y-4">
            <FormAlert type="error" message={pwError} onDismiss={() => setPwError('')} />
            <FormAlert type="success" message={pwSuccess} onDismiss={() => setPwSuccess('')} />

            <div className="space-y-1.5">
              <label
                htmlFor="currentPassword"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Current Password
              </label>
              <input
                id="currentPassword"
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) =>
                  setPwForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
                placeholder="Enter current password"
                className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 transition focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="newPassword"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  New Password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  required
                  value={pwForm.newPassword}
                  onChange={(e) =>
                    setPwForm((prev) => ({ ...prev, newPassword: e.target.value }))
                  }
                  placeholder="Enter new password"
                  className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 transition focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  value={pwForm.confirmPassword}
                  onChange={(e) =>
                    setPwForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                  }
                  placeholder="Confirm new password"
                  className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 transition focus:ring-2 focus:outline-none ${accent.focusBorder} ${accent.focusRing}`}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingPw}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingPw && <Loader2 className="h-4 w-4 animate-spin" />}
                Update Password
              </button>
            </div>
          </form>
        </section>
      </div>
    </AppLayout>
  )
}
