import { Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import AuthLayout from '../components/AuthLayout'
import FormAlert from '../components/FormAlert'
import { useAuth } from '../context/AuthContext'
import { unwrapPayload } from '../utils/apiHelpers'
import { getDashboardPathByRole, setStoredUser } from '../utils/auth'

export default function OAuth2CallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { completeOAuthLogin } = useAuth()
  const [error, setError] = useState('')
  const handledRef = useRef(false)

  useEffect(() => {
    if (handledRef.current) return

    const windowParams = new URLSearchParams(window.location.search)
    const oauthError = windowParams.get('error') || searchParams.get('error')
    if (oauthError) {
      handledRef.current = true
      setError(`Google authentication failed: ${oauthError}`)
      return
    }

    const accessToken =
      windowParams.get('accessToken') ||
      windowParams.get('token') ||
      windowParams.get('access_token') ||
      searchParams.get('accessToken') ||
      searchParams.get('token') ||
      searchParams.get('access_token')
    const refreshToken =
      windowParams.get('refreshToken') ||
      windowParams.get('refresh_token') ||
      searchParams.get('refreshToken') ||
      searchParams.get('refresh_token')
    const role = windowParams.get('role') || searchParams.get('role')
    const email = windowParams.get('email') || searchParams.get('email')
    const mustChangePassword =
      windowParams.get('mustChangePassword') || searchParams.get('mustChangePassword')

    if (!accessToken) {
      handledRef.current = true
      setError('Missing access token in OAuth2 callback URL.')
      return
    }

    handledRef.current = true

    const finalizeOAuth = async () => {
      try {
        const result = completeOAuthLogin({
          accessToken,
          refreshToken,
          role,
          email,
          mustChangePassword: mustChangePassword ?? false,
        })

        // Enrich user email from /Create/getProfile if missing from URL/JWT
        if (!result.user?.email) {
          try {
            const profileRes = await api.get('/Create/getProfile')
            const profile = unwrapPayload(profileRes)
            if (profile && typeof profile === 'object' && profile.email) {
              setStoredUser({
                ...result.user,
                email: profile.email,
              })
            }
          } catch {
            // Proceed cleanly to dashboard even if optional profile enrichment fails
          }
        }

        const targetPath = result.mustChangePassword
          ? '/force-change-password'
          : getDashboardPathByRole(result.role)
        navigate(targetPath, { replace: true })
      } catch (err) {
        handledRef.current = false
        setError(err?.message || 'Failed to complete Google sign-in.')
      }
    }

    finalizeOAuth()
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
            className="flex w-full items-center justify-center rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-slate-800"
          >
            Back to Sign In
          </Link>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
          <p className="mt-3 text-sm text-zinc-300">Verifying credentials and redirecting...</p>
        </div>
      )}
    </AuthLayout>
  )
}
