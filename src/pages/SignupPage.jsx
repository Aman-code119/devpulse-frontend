import { ArrowRight, Loader2, Lock, Mail, User } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import FormAlert from '../components/FormAlert'
import FormInput from '../components/FormInput'
import GoogleOAuthButton from '../components/GoogleOAuthButton'
import { useAuth } from '../context/AuthContext'
import { useUiPreferences } from '../context/UiPreferencesContext'
import { extractErrorMessage, extractResponseMessage } from '../utils/auth'

export default function SignupPage() {
  const { signup } = useAuth()
  const { accent } = useUiPreferences()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const responseMessage = await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      })

      setForm({ name: '', email: '', password: '' })
      setSuccess(
        extractResponseMessage(
          responseMessage,
          'Account created successfully. Redirecting to login...'
        )
      )

      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 1200)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to create account.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      showShowcase
      title="Create your account"
      subtitle="Start monitoring endpoints with DevPulse"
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
      <div className="space-y-4">
        <GoogleOAuthButton />

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-800" />
          <span className="mx-3 shrink text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            or register with email
          </span>
          <div className="flex-grow border-t border-slate-800" />
        </div>

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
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
            autoComplete="off"
            required
            minLength={1}
          />

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-cyan-400 focus:ring-2 focus:ring-emerald-500/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </AuthLayout>
  )
}
