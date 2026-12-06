import { ArrowRight, FlaskConical } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import DevPulseLogo from './DevPulseLogo'
import FreeTrialWidget from './FreeTrialWidget'
import MonitoringAnimation from './MonitoringAnimation'

export default function AuthLayout({ title, subtitle, children, footer, showShowcase = false }) {
  const [trialOpen, setTrialOpen] = useState(false)

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#09090B] text-zinc-100">
      {/* Architectural Dot + Line Matrix Grid */}
      <div
        aria-hidden="true"
        className="dp-grid-bg pointer-events-none fixed inset-0 opacity-65"
      />
      {/* Top Emerald-Cyan Spotlight Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_26%_38%,rgba(16,185,129,0.14),rgba(6,182,212,0.06)_42%,transparent_72%)]"
      />

      {/* Full-Width Minimal Top Navbar */}
      {showShowcase && (
        <header className="relative z-20 border-b border-zinc-800/80 bg-[#09090B]/80 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <Link to="/login" className="inline-flex items-center">
              <DevPulseLogo size="sm" />
            </Link>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 sm:inline-flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                Monitoring Engine Active
              </span>

              <button
                type="button"
                onClick={() => setTrialOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-emerald-500/40 hover:bg-zinc-900 hover:text-emerald-300"
              >
                Explore Live Demo
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <div
        className={`relative z-10 mx-auto flex w-full flex-1 flex-col justify-center px-4 sm:px-6 ${
          showShowcase ? 'max-w-6xl py-4 lg:py-5' : 'max-w-md py-10'
        }`}
      >
        {showShowcase ? (
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left Showcase Column */}
            <div className="space-y-3.5 lg:col-span-6">
              <div>
                <h2 className="text-2xl font-bold tracking-tight leading-[1.15] text-zinc-50 sm:text-3xl xl:text-[34px]">
                  Know what failed, why it failed, and how to fix it.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Continuous HTTP monitoring with instant root-cause diagnostics, remediation
                  suggestions, and automated downtime alerts.
                </p>
              </div>

              <MonitoringAnimation />

              {/* Glowing Emerald Free Trial Banner */}
              <div className="rounded-xl border border-emerald-500/40 bg-[#121215]/95 p-3.5 shadow-[0_0_26px_-10px_rgba(16,185,129,0.5)]">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                      <FlaskConical className="h-4 w-4 text-emerald-400" />
                      Try Instant Check
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Test any public API endpoint right now — 5 free checks, no signup.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTrialOpen(true)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-xs font-semibold text-zinc-950 shadow-sm shadow-emerald-500/25 transition hover:from-emerald-400 hover:to-cyan-400"
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    5 Free Checks
                  </button>
                </div>
              </div>
            </div>

            {/* Right Auth Card Column */}
            <div className="lg:col-span-6">
              <div className="mx-auto w-full max-w-md">
                {/* Brushed Metallic Top Highlight Wrapper */}
                <div className="rounded-2xl bg-gradient-to-b from-zinc-400/35 via-zinc-800/80 to-zinc-800/90 p-[1px] shadow-[0_24px_56px_-16px_rgba(0,0,0,0.85)]">
                  <div className="rounded-[15px] bg-[#121215]/95 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-sm sm:p-6">
                    <div className="mb-4">
                      <h1 className="text-xl font-semibold tracking-tight text-zinc-50">{title}</h1>
                      {subtitle && <p className="mt-1 text-xs text-zinc-400">{subtitle}</p>}
                    </div>
                    {children}
                  </div>
                </div>
                {footer && <div className="mt-4 text-center text-sm text-zinc-400">{footer}</div>}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8 flex flex-col items-center text-center">
              <Link to="/login" className="mb-4 inline-block">
                <DevPulseLogo size="lg" />
              </Link>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">{title}</h1>
              {subtitle && <p className="mt-1.5 text-sm text-zinc-400">{subtitle}</p>}
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-6 shadow-2xl shadow-black/60 sm:p-8">
              {children}
            </div>

            {footer && <div className="mt-6 text-center text-sm text-zinc-400">{footer}</div>}
          </>
        )}
      </div>

      <FreeTrialWidget isOpen={trialOpen} onClose={() => setTrialOpen(false)} />
    </div>
  )
}
