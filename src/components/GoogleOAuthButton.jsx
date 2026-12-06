// // const GOOGLE_OAUTH_URL = 'http://localhost:8081/oauth2/authorization/google'
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''
// window.location.href = `${API_BASE_URL}/oauth2/authorization/google`

// export default function GoogleOAuthButton({ compact = false }) {
//   const handleGoogleLogin = () => {
//     window.location.href = GOOGLE_OAUTH_URL
//   }
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''
const GOOGLE_OAUTH_URL = `${API_BASE_URL}/oauth2/authorization/google`

export default function GoogleOAuthButton({ compact = false }) {
  const handleGoogleLogin = () => {
    window.location.href = GOOGLE_OAUTH_URL
  }

  return (
    <button
      type="button"
      onClick={handleGoogleLogin}
      className={`flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-700/80 bg-slate-950/90 font-medium text-zinc-100 transition hover:border-slate-600 hover:bg-slate-900 ${
        compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-2H12z"
        />
        <path
          fill="#34A853"
          d="M3.6 7.4l3.2 2.4C7.7 7.6 9.7 6 12 6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 8.4 2.5 5.2 4.6 3.6 7.4z"
        />
        <path
          fill="#FBBC05"
          d="M12 21.5c2.5 0 4.7-.8 6.3-2.3l-2.9-2.4c-.8.6-1.9 1.1-3.4 1.1-2.5 0-4.7-1.7-5.5-4l-3.3 2.5c1.6 3 4.8 5.1 8.8 5.1z"
        />
        <path
          fill="#4285F4"
          d="M21.1 12.2c0-.6-.1-1.1-.2-2H12v3.9h5.5c-.3 1.2-1 2.2-2.1 2.9l2.9 2.4c1.7-1.6 2.8-4 2.8-7.2z"
        />
      </svg>
      <span>Continue with Google</span>
    </button>
  )
}
