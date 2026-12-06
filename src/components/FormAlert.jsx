import { AlertCircle, CheckCircle2, LogIn, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AUTH_EVENTS, clearStoredAuth } from '../utils/auth'

export default function FormAlert({ type = 'error', message, onDismiss, autoDismissMs = 3800 }) {
  const navigate = useNavigate()
  const [dismissedMessage, setDismissedMessage] = useState(null)

  const isVisible = Boolean(message) && dismissedMessage !== message

  useEffect(() => {
    if (!message || autoDismissMs <= 0) return undefined

    const timer = window.setTimeout(() => {
      setDismissedMessage(message)
      onDismiss?.()
    }, autoDismissMs)

    return () => window.clearTimeout(timer)
  }, [message, autoDismissMs, onDismiss])

  if (!isVisible) return null

  const isSuccess = type === 'success'
  const showRelogin =
    !isSuccess &&
    /\(401\)|\(403\)|session expired|permission denied|not allowed to access/i.test(message)

  const handleDismiss = () => {
    setDismissedMessage(message)
    onDismiss?.()
  }

  const handleRelogin = () => {
    clearStoredAuth()
    window.dispatchEvent(new CustomEvent(AUTH_EVENTS.LOGOUT))
    navigate('/login', { replace: true })
  }

  return (
    <div
      role="alert"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed transition-all ${
        isSuccess
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          : 'border-red-500/30 bg-red-500/10 text-red-300'
      }`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        ) : (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
        )}
        <span className="break-words">{message}</span>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {showRelogin && (
          <button
            type="button"
            onClick={handleRelogin}
            className="inline-flex items-center gap-1.5 rounded-md border border-red-400/30 bg-red-500/15 px-2.5 py-1 text-xs font-medium text-red-200 transition hover:bg-red-500/25"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign in again
          </button>
        )}

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss message"
          className={`rounded-md p-1 transition ${
            isSuccess
              ? 'text-emerald-300/70 hover:bg-emerald-500/20 hover:text-emerald-200'
              : 'text-red-300/70 hover:bg-red-500/20 hover:text-red-200'
          }`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
