import { ArrowLeft, ArrowRight, KeyRound, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import AuthLayout from '../components/AuthLayout'
import FormAlert from '../components/FormAlert'
import FormInput from '../components/FormInput'
import { extractErrorMessage, extractResponseMessage } from '../utils/auth'

const MODES = {
  REQUEST_OTP: 'request_otp',
  VERIFY_OTP: 'verify_otp',
  CHANGE_PASSWORD: 'change_password',
}

export default function ForgotPasswordPage() {
  const navigate = useNavigate()

  const [mode, setMode] = useState(MODES.REQUEST_OTP)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Step 1: passwordResetRequestDTO ({ email })
  const [email, setEmail] = useState('')

  // Step 2: verifyOTPRequestDTO ({ email, otp, newPassword })
  const [otpForm, setOtpForm] = useState({
    otp: '',
    newPassword: '',
  })

  // Mode 3: changePasswordRequestDTO ({ currentPassword, newPassword, confirmPassword })
  const [changeForm, setChangeForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const switchMode = (nextMode) => {
    setError('')
    setSuccess('')
    setMode(nextMode)
  }

  const handleRequestOtp = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const response = await api.post('/Create/request-forgot-Password', null, {
        params: { email: email.trim() },
      })
      setSuccess(extractResponseMessage(response.data, 'OTP sent to your email address.'))
      setMode(MODES.VERIFY_OTP)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to request password reset OTP.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerifyOtp = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const response = await api.post('/Create/verifyOTP', {
        email: email.trim(),
        otp: otpForm.otp.trim(),
        newPassword: otpForm.newPassword,
      })
      setSuccess(
        extractResponseMessage(
          response.data,
          'Password reset verified successfully. Redirecting to login...'
        )
      )
      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 1200)
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid OTP or reset failed.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleChangePassword = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (changeForm.newPassword !== changeForm.confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }

    setSubmitting(true)

    try {
      const response = await api.patch('/Create/change-password', {
        currentPassword: changeForm.currentPassword,
        newPassword: changeForm.newPassword,
        confirmPassword: changeForm.confirmPassword,
      })
      setSuccess(extractResponseMessage(response.data, 'Password changed successfully.'))
      setChangeForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to change password.'))
    } finally {
      setSubmitting(false)
    }
  }

  const isOtpFlow = mode === MODES.REQUEST_OTP || mode === MODES.VERIFY_OTP

  return (
    <AuthLayout
      title="Password Recovery"
      subtitle="Reset via OTP or update an existing password"
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-medium text-blue-400 transition hover:text-blue-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>
      }
    >
      {/* Mode Switcher */}
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-zinc-800 bg-zinc-950 p-1">
        <button
          type="button"
          onClick={() => switchMode(MODES.REQUEST_OTP)}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
            isOtpFlow
              ? 'bg-zinc-800 text-zinc-100 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Forgot Password (OTP)
        </button>
        <button
          type="button"
          onClick={() => switchMode(MODES.CHANGE_PASSWORD)}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
            mode === MODES.CHANGE_PASSWORD
              ? 'bg-zinc-800 text-zinc-100 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Change Password
        </button>
      </div>

      <div className="space-y-4">
        <FormAlert type="error" message={error} />
        <FormAlert type="success" message={success} />

        {mode === MODES.REQUEST_OTP && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <FormInput
              id="reset-email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              icon={Mail}
              autoComplete="email"
              required
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-500 focus:ring-2 focus:ring-blue-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending OTP...
                </>
              ) : (
                <>
                  Send OTP
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => switchMode(MODES.VERIFY_OTP)}
                className="text-xs text-zinc-400 transition hover:text-blue-400"
              >
                Already have an OTP? Verify &amp; reset password
              </button>
            </div>
          </form>
        )}

        {mode === MODES.VERIFY_OTP && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <FormInput
              id="verify-email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              icon={Mail}
              autoComplete="email"
              required
            />

            <FormInput
              id="otp"
              label="OTP Code"
              type="text"
              value={otpForm.otp}
              onChange={(e) => setOtpForm((prev) => ({ ...prev, otp: e.target.value }))}
              placeholder="Enter OTP"
              icon={ShieldCheck}
              required
            />

            <FormInput
              id="otp-new-password"
              label="New Password"
              type="password"
              value={otpForm.newPassword}
              onChange={(e) => setOtpForm((prev) => ({ ...prev, newPassword: e.target.value }))}
              placeholder="Enter new password"
              icon={Lock}
              autoComplete="off"
              required
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-500 focus:ring-2 focus:ring-blue-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying OTP...
                </>
              ) : (
                <>
                  Verify OTP &amp; Reset
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => switchMode(MODES.REQUEST_OTP)}
                className="text-xs text-zinc-400 transition hover:text-blue-400"
              >
                Resend OTP
              </button>
            </div>
          </form>
        )}

        {mode === MODES.CHANGE_PASSWORD && (
          <form onSubmit={handleChangePassword} className="space-y-4">
            <FormInput
              id="current-password"
              label="Current Password"
              type="password"
              value={changeForm.currentPassword}
              onChange={(e) =>
                setChangeForm((prev) => ({ ...prev, currentPassword: e.target.value }))
              }
              placeholder="Enter current password"
              icon={KeyRound}
              autoComplete="off"
              required
            />

            <FormInput
              id="change-new-password"
              label="New Password"
              type="password"
              value={changeForm.newPassword}
              onChange={(e) => setChangeForm((prev) => ({ ...prev, newPassword: e.target.value }))}
              placeholder="Enter new password"
              icon={Lock}
              autoComplete="off"
              required
            />

            <FormInput
              id="confirm-password"
              label="Confirm Password"
              type="password"
              value={changeForm.confirmPassword}
              onChange={(e) =>
                setChangeForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
              }
              placeholder="Confirm new password"
              icon={Lock}
              autoComplete="off"
              required
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-500 focus:ring-2 focus:ring-blue-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating password...
                </>
              ) : (
                <>
                  Update Password
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </AuthLayout>
  )
}
