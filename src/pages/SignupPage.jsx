import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import AuthLayout from '../components/AuthLayout'
import FormAlert from '../components/FormAlert'
import FormInput from '../components/FormInput'
import GoogleOAuthButton from '../components/GoogleOAuthButton'
import { useAuth } from '../context/AuthContext'
import { useUiPreferences } from '../context/UiPreferencesContext'
import {
  extractErrorMessage,
  extractResponseMessage,
  getDashboardPathByRole,
} from '../utils/auth'

const RESEND_COOLDOWN_SECONDS = 60

export default function SignupPage() {
  const { signup } = useAuth()
  const { accent } = useUiPreferences()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [otp, setOtp] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)

  useEffect(() => {
    if (resendCooldown <= 0) return undefined
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleSendOtp = async (event) => {
    event.preventDefault()
    const cleanName = form.name.trim()
    const cleanEmail = form.email.trim()
    const cleanPassword = form.password

    if (!cleanName || !cleanEmail || !cleanPassword) {
      setError('Please complete your name, email, and password.')
      return
    }

    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const response = await api.post('/Create/send-register-otp', {
        email: cleanEmail,
      })
      setSuccess(
        extractResponseMessage(response.data, 'OTP sent to your email.')
      )
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
      setStep(2)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to send verification OTP.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending) return
    const cleanEmail = form.email.trim()
    if (!cleanEmail) return

    setError('')
    setSuccess('')
    setResending(true)

    try {
      const response = await api.post('/Create/send-register-otp', {
        email: cleanEmail,
      })
      setSuccess(
        extractResponseMessage(response.data, 'OTP sent to your email.')
      )
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to resend verification OTP.'))
    } finally {
      setResending(false)
    }
  }

  const handleVerifyAndCreate = async (event) => {
    event.preventDefault()
    const cleanOtp = otp.trim()
    if (!cleanOtp) {
      setError('Please enter the 6-digit verification OTP sent to your email.')
      return
    }

    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const result = await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        otp: cleanOtp,
      })

      setForm({ name: '', email: '', password: '' })
      setOtp('')

      if (result.mustChangePassword) {
        navigate('/force-change-password', { replace: true })
        return
      }

      const targetPath =
        result.role === 'ADMIN' ? '/admin/dashboard' : getDashboardPathByRole(result.role || 'USER')
      navigate(targetPath, { replace: true })
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid OTP or registration failed.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title={step === 1 ? 'Create your account' : 'Verify your email'}
      subtitle={
        step === 1
          ? 'Start monitoring endpoints with DevPulse'
          : 'Enter the 6-digit OTP to activate your workspace'
      }
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className={`font-medium transition ${accent.text} ${accent.textHover}`}
          >
            Sign in
          </Link>
        </>
      }
    >
      {/* 2-Step Registration Progress */}
      <div className="mb-2.5 grid grid-cols-2 gap-1.5">
        <div
          className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
            step === 1
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-emerald-500/20 bg-emerald-500/[0.04] text-emerald-400/90'
          }`}
        >
          {step > 1 ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          ) : (
            <span className="font-mono text-[10px]">1.</span>
          )}
          <span className="truncate">Account Details</span>
        </div>

        <div
          className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
            step === 2
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-zinc-800 bg-zinc-950/70 text-zinc-500'
          }`}
        >
          <span className="font-mono text-[10px]">2.</span>
          <span className="truncate">Verify Email OTP</span>
        </div>
      </div>

      {step === 1 ? (
        <div className="space-y-2.5">
          <GoogleOAuthButton compact />

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-slate-800" />
            <span className="mx-3 shrink text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              or register with email
            </span>
            <div className="flex-grow border-t border-slate-800" />
          </div>

          <form onSubmit={handleSendOtp} autoComplete="off" className="space-y-2">
            <FormAlert type="error" message={error} onDismiss={() => setError('')} />
            <FormAlert type="success" message={success} onDismiss={() => setSuccess('')} />

            <FormInput
              id="name"
              label="Name"
              type="text"
              value={form.name}
              onChange={handleChange('name')}
              placeholder="Jane Doe"
              icon={User}
              autoComplete="name"
              required
              minLength={1}
            />

            <FormInput
              id="email"
              label="Email"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              placeholder="you@company.com"
              icon={Mail}
              autoComplete="email"
              required
              minLength={1}
            />

            <FormInput
              id="password"
              label="Password"
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              placeholder="Create a password"
              icon={Lock}
              autoComplete="new-password"
              required
              minLength={1}
            />

            <button
              type="submit"
              disabled={submitting}
              className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-cyan-400 focus:ring-2 focus:ring-emerald-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending Verification OTP...
                </>
              ) : (
                <>
                  Send Verification OTP
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        <form onSubmit={handleVerifyAndCreate} autoComplete="off" className="space-y-3">
          <FormAlert type="error" message={error} onDismiss={() => setError('')} />
          <FormAlert type="success" message={success} onDismiss={() => setSuccess('')} />

          <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950/75 px-3 py-2 text-xs">
            <div className="min-w-0">
              <p className="truncate font-medium text-zinc-100">{form.name.trim()}</p>
              <p className="truncate text-[11px] text-zinc-400">{form.email.trim()}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setError('')
                setSuccess('')
                setStep(1)
              }}
              className="shrink-0 font-medium text-emerald-400 transition hover:text-emerald-300"
            >
              Edit
            </button>
          </div>

          <FormInput
            id="register-otp"
            label="6-Digit Email OTP"
            type="text"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="Enter 6-digit OTP"
            icon={ShieldCheck}
            autoComplete="one-time-code"
            required
            minLength={1}
          />

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-cyan-400 focus:ring-2 focus:ring-emerald-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying &amp; Creating Account...
              </>
            ) : (
              <>
                Verify &amp; Create Account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <div className="flex items-center justify-center pt-0.5">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendCooldown > 0 || resending}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-3 w-3 ${resending ? 'animate-spin' : ''}`} />
              {resending
                ? 'Resending OTP...'
                : resendCooldown > 0
                  ? `Resend OTP in ${resendCooldown}s`
                  : 'Resend OTP'}
            </button>
          </div>
        </form>
      )}
    </AuthLayout>
  )
}
