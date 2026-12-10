import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import FormAlert from '../components/FormAlert'
import FormInput from '../components/FormInput'
import GoogleOAuthButton from '../components/GoogleOAuthButton'
import { useAuth } from '../context/AuthContext'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { extractErrorMessage, getDashboardPathByRole } from '../utils/auth'

export default function LoginPage() {
  const { login } = useAuth()
  const { accent } = useUiPreferences()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const result = await login({
        email: form.email.trim(),
        password: form.password,
      })

      if (result.role !== 'USER' && result.role !== 'ADMIN') {
        setError('Unable to determine account role from server response.')
        return
      }

      setForm({ email: '', password: '' })
      if (result.mustChangePassword) {
        navigate('/force-change-password', { replace: true })
        return
      }
      navigate(getDashboardPathByRole(result.role), { replace: true })
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Sign in to DevPulse"
      subtitle="Access your API monitoring workspace"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className={`font-medium transition ${accent.text} ${accent.textHover}`}
          >
            Create an account
          </Link>
        </>
      }
    >
      <div className="space-y-2.5">
        <GoogleOAuthButton compact />

        <div className="relative flex items-center">
          <div className="flex-grow border-t border-slate-800" />
          <span className="mx-3 shrink text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            or sign in with email
          </span>
          <div className="flex-grow border-t border-slate-800" />
        </div>

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-2.5">
          <FormAlert type="error" message={error} onDismiss={() => setError('')} />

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

          <div className="space-y-1.5">
            <FormInput
              id="password"
              label="Password"
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              placeholder="••••••••"
              icon={Lock}
              autoComplete="off"
              required
              minLength={1}
            />
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className={`text-xs font-medium transition ${accent.text} ${accent.textHover}`}
              >
                Forgot password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-cyan-400 focus:ring-2 focus:ring-emerald-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign in
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </AuthLayout>
  )
}
