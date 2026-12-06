import { FlaskConical, X } from 'lucide-react'
import { useUiPreferences } from '../context/UiPreferencesContext'
import FreeTrialPanel from './FreeTrialPanel'

export default function FreeTrialWidget({ isOpen, onClose }) {
  const { accent } = useUiPreferences()

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="trial-modal-title"
        className="dp-surface relative z-10 w-full max-w-xl rounded-2xl border shadow-2xl"
      >
        <div className="dp-border flex items-center justify-between border-b px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${accent.softBg} ${accent.text}`}
            >
              <FlaskConical className="h-4 w-4" />
            </span>
            <div>
              <h2 id="trial-modal-title" className="text-base font-semibold text-zinc-100">
                Try Instant Check
              </h2>
              <p className="text-xs text-zinc-400">5 Free Checks — No Signup Required</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close trial modal"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5">
          <FreeTrialPanel compactHeader onSignInClick={onClose} />
        </div>
      </div>
    </div>
  )
}
