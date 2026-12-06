import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import DevPulseLogo from './DevPulseLogo'

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#09090B] text-zinc-100 max-lg:overflow-y-auto lg:h-screen lg:overflow-hidden">
      {/* Architectural Dot + Line Matrix Grid */}
      <div
        aria-hidden="true"
        className="dp-grid-bg pointer-events-none fixed inset-0 opacity-60"
      />
      {/* Top Emerald-Cyan Spotlight Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(16,185,129,0.14),rgba(6,182,212,0.06)_42%,transparent_72%)]"
      />

      {/* Fixed Top Bar */}
      <header className="fixed top-0 right-0 left-0 z-50 border-b border-zinc-800/80 bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="inline-flex items-center">
            <DevPulseLogo size="sm" />
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-emerald-500/40 hover:bg-zinc-900 hover:text-emerald-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Single-Viewport Centered Auth Card */}
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 pt-14 pb-4 sm:px-6 lg:pt-12 lg:pb-2">
        <div className="mb-2 text-center">
          <h1 className="text-lg font-semibold leading-tight tracking-tight text-zinc-50 sm:text-xl">
            {title}
          </h1>
          {subtitle && <p className="mt-0.5 text-xs text-zinc-400">{subtitle}</p>}
        </div>

        {/* Brushed Metallic Top Highlight Card */}
        <div className="rounded-2xl bg-gradient-to-b from-zinc-400/30 via-zinc-800/80 to-zinc-800/90 p-[1px] shadow-[0_24px_56px_-16px_rgba(0,0,0,0.85)]">
          <div className="rounded-[15px] bg-[#121215]/95 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-sm sm:p-5">
            {children}
          </div>
        </div>

        {footer && <div className="mt-2.5 text-center text-xs text-zinc-400">{footer}</div>}
      </main>
    </div>
  )
}
