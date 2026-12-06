import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDashboardPathByRole } from '../utils/auth'

export default function BackButton({ fallbackTo, label = 'Back' }) {
  const navigate = useNavigate()
  const { role } = useAuth()

  const handleBack = () => {
    const idx = window.history.state?.idx
    if (typeof idx === 'number' && idx > 0) {
      navigate(-1)
    } else {
      navigate(fallbackTo || getDashboardPathByRole(role), { replace: true })
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="dp-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-zinc-100"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      {label}
    </button>
  )
}
