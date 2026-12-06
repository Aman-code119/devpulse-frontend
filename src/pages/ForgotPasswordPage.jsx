import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Lock, Mail, RefreshCw, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import AuthLayout from '../components/AuthLayout'
import FormAlert from '../components/FormAlert'
import FormInput from '../components/FormInput'
import { extractErrorMessage, extractResponseMessage } from '../utils/auth'

const STEPS = [
  { id: 1, label: 'Email' },
  { id: 2, label: 'Verify OTP' },
  { id: 3, label: 'Reset Password' },
]

export default function ForgotPasswordPage() {
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)

  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleRequestOtp = async (event) => {
    event.preventDefault()
    const cleanEmail = email.trim()
    if (!cleanEmail) {
      setError('Please enter your registered email address.')
      return
    }

    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const response = await api.post('/Create/request-forgot-Password', null, {
        params: { email: cleanEmail },
      })
      setSuccess(
        extractResponseMessage(response.data, 'OTP sent to your registered email.')
      )
      setStep(2)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to send password reset OTP.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleResendOtp = async () => {
    const cleanEmail = email.trim()
    if (!cleanEmail) return

    setError('')
    setSuccess('')
    setResending(true)

    try {
      const response = await api.post('/Create/request-forgot-Password', null, {
        params: { email: cleanEmail },
      })
      setSuccess(
        extractResponseMessage(response.data, 'OTP sent to your registered email.')
      )
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to resend OTP.'))
    } finally {
      setResending(false)
    }
  }

  const handleVerifyOtpStep = (event) => {
    event.preventDefault()
    const cleanOtp = otp.trim()
    if (!cleanOtp) {
      setError('Please enter the OTP sent to your registered email.')
      return
    }

    setError('')
    setSuccess('OTP verified. Enter and confirm your new password below.')
    setStep(3)
  }

  const handleResetPassword = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!newPassword) {
      setError('Please enter a new password.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }

    setSubmitting(true)

    try {
      const response = await api.post('/Create/verifyOTP', {
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      })
      setSuccess(
        extractResponseMessage(
          response.data,
          'Password reset successful. Redirecting to sign in...'
        )
      )
      setOtp('')
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 1100)
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid OTP or password reset failed.'))
    } finally {
      setSubmitting(false)
    }
  }

  const subtitleByStep = {
    1: 'Enter your registered email to receive a one-time code',
    2: 'Enter the verification OTP sent to your email',
    3: 'Set a strong new password for your DevPulse account',
  }

  return (
    <AuthLayout
      title="Reset Password"
      subtitle={subtitleByStep[step]}
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-medium text-emerald-400 transition hover:text-emerald-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>
      }
    >
      {/* 3-Step Recovery Progress */}
      <div className="mb-4 grid grid-cols-3 gap-1.5">
        {STEPS.map((item) => {
          const completed = step > item.id
          const active = step === item.id
          return (
            <div
              key={item.id}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                active
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : completed
                    ? 'border-emerald-500/20 bg-emerald-500/[0.04] text-emerald-400/90'
                    : 'border-zinc-800 bg-zinc-950/70 text-zinc-500'
              }`}
            >
              {completed ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              ) : (
                <span className="font-mono text-[10px]">{item.id}.</span>
              )}
              <span className="truncate">{item.label}</span>
            </div>
          )
        })}
      </div>

      <div className="space-y-3">
        <FormAlert type="error" message={error} onDismiss={() => setError('')} />
        <FormAlert type="success" message={success} onDismiss={() => setSuccess('')} />

        {step === 1 && (
          <form onSubmit={handleRequestOtp} autoComplete="off" className="space-y-3.5">
            <FormInput
              id="reset-email"
              label="Registered Email"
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
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-cyan-400 focus:ring-2 focus:ring-emerald-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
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
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtpStep} autoComplete="off" className="space-y-3.5">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950/75 px-3 py-2 text-xs">
              <span className="truncate text-zinc-300">
                Email: <span className="font-medium text-zinc-100">{email.trim()}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setError('')
                  setSuccess('')
                  setStep(1)
                }}
                className="shrink-0 font-medium text-emerald-400 transition hover:text-emerald-300"
              >
                Change
              </button>
            </div>

            <FormInput
              id="otp-code"
              label="OTP Code"
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit OTP from email"
              icon={ShieldCheck}
              autoComplete="one-time-code"
              required
            />

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-cyan-400 focus:ring-2 focus:ring-emerald-500/40 focus:outline-none"
            >
              Verify OTP
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resending}
                className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-emerald-300 disabled:opacity-60"
              >
                <RefreshCw className={`h-3 w-3 ${resending ? 'animate-spin' : ''}`} />
                {resending ? 'Resending OTP...' : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} autoComplete="off" className="space-y-3">
            <FormInput
              id="otp-new-password"
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              icon={Lock}
              autoComplete="new-password"
              required
            />

            <FormInput
              id="otp-confirm-password"
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              icon={Lock}
              autoComplete="new-password"
              required
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-cyan-400 focus:ring-2 focus:ring-emerald-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating Password...
                </>
              ) : (
                <>
                  Confirm Password Reset
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-between pt-0.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setError('')
                  setSuccess('')
                  setStep(2)
                }}
                className="text-zinc-400 transition hover:text-emerald-300"
              >
                ← Edit OTP
              </button>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resending}
                className="text-zinc-400 transition hover:text-emerald-300 disabled:opacity-60"
              >
                {resending ? 'Resending...' : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </AuthLayout>
  )
}
