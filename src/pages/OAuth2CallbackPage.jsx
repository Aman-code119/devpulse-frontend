import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import FormAlert from '../components/FormAlert'
import { useAuth } from '../context/AuthContext'
import { getDashboardPathByRole } from '../utils/auth'

export default function OAuth2CallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { completeOAuthLogin } = useAuth()
  const [error, setError] = useState('')

  useEffect(() => {
    const oauthError = searchParams.get('error')
    if (oauthError) {
      setError(`Google authentication failed: ${oauthError}`)
      return
    }

    const accessToken =
      searchParams.get('accessToken') ||
      searchParams.get('token') ||
      searchParams.get('access_token')
    const refreshToken =
      searchParams.get('refreshToken') || searchParams.get('refresh_token')
    const role = searchParams.get('role')
    const email = searchParams.get('email')

    if (!accessToken) {
      setError('Missing access token in OAuth2 callback URL.')
      return
    }

    try {
      const result = completeOAuthLogin({ accessToken, refreshToken, role, email })
      if (result.role !== 'USER' && result.role !== 'ADMIN') {
        setError('Unable to determine account role from OAuth2 login.')
        return
      }
      navigate(getDashboardPathByRole(result.role), { replace: true })
    } catch (err) {
      setError(err?.message || 'Failed to complete Google sign-in.')
    }
  }, [searchParams, completeOAuthLogin, navigate])

  return (
    <AuthLayout
      title="Signing you in"
      subtitle="Completing Google OAuth2 authentication"
    >
      {error ? (
        <div className="space-y-4">
          <FormAlert type="error" message={error} />
          <Link
            to="/login"
            className="flex w-full items-center justify-center rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-slate-800"
          >
            Back to Sign In
          </Link>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-blue-400" />
          <p className="mt-3 text-sm text-zinc-300">Verifying credentials and redirecting...</p>
        </div>
      )}
    </AuthLayout>
  )
}
