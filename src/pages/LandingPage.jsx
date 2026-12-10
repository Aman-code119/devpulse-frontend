import {
  Activity,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Cpu,
  FlaskConical,
  GitCommitHorizontal,
  Radar,
  ShieldCheck,
  Terminal,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DevPulseLogo from '../components/DevPulseLogo'
import FreeTrialPanel from '../components/FreeTrialPanel'
import MonitoringAnimation from '../components/MonitoringAnimation'
import { useAuth } from '../context/AuthContext'
import { getDashboardPathByRole } from '../utils/auth'

const CAPABILITIES = [
  {
    icon: Radar,
    title: 'Continuous Health Probes',
    description:
      'Monitor public and authenticated HTTP endpoints on configurable intervals with exact status codes and millisecond latency.',
    accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  },
  {
    icon: Terminal,
    title: 'Root-Cause & Fix Diagnostics',
    description:
      'Every check separates healthy HTTP 2xx signals from 4xx/5xx failures and surfaces clear root-cause reasons and remediation steps.',
    accent: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  },
  {
    icon: BellRing,
    title: 'Incident & Resolution Alerts',
    description:
      'Receive immediate downtime alerts when thresholds break, track active incidents, and review full resolution timelines.',
    accent: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
  },
]

const PIPELINE_STEPS = [
  {
    step: '01',
    icon: Activity,
    title: 'Scheduled HTTP Probes',
    detail:
      'Lightweight workers execute GET, POST, PUT, PATCH, or DELETE requests against your registered endpoints at your chosen cadence.',
  },
  {
    step: '02',
    icon: Cpu,
    title: 'Latency & Diagnostic Engine',
    detail:
      'Responses are evaluated by HTTP status class and latency, attaching clear reasons and actionable remediation advice for failures.',
  },
  {
    step: '03',
    icon: ShieldCheck,
    title: 'Real-Time Alerts & Dashboards',
    detail:
      'Healthy checks keep green uptime streaks intact while failures trigger instant alerts and grouped incident logs for rapid recovery.',
  },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const { isAuthenticated, user, role, mustChangePassword } = useAuth()
  const instantSectionRef = useRef(null)
  const instantUrlInputRef = useRef(null)
  const [highlightInstantCheck, setHighlightInstantCheck] = useState(false)

  const dashboardPath =
    isAuthenticated && user && (role === 'USER' || role === 'ADMIN')
      ? mustChangePassword
        ? '/force-change-password'
        : getDashboardPathByRole(role)
      : null

  useEffect(() => {
    if (!highlightInstantCheck) return undefined
    const timer = setTimeout(() => setHighlightInstantCheck(false), 1600)
    return () => clearTimeout(timer)
  }, [highlightInstantCheck])

  const handleFocusInstantCheck = () => {
    instantSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setHighlightInstantCheck(true)
    setTimeout(() => {
      instantUrlInputRef.current?.focus({ preventScroll: true })
    }, 350)
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[var(--dp-bg-base)] text-zinc-100">
      {/* Architectural Grid & Atmospheric Glow */}
      <div
        aria-hidden="true"
        className="dp-grid-bg pointer-events-none fixed inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 45% at 50% 0%, var(--dp-glow, rgba(16, 185, 129, 0.16)), rgba(6, 182, 212, 0.05) 48%, transparent 78%)',
        }}
      />

      {/* Fixed Minimal Top Navbar */}
      <header className="fixed top-0 right-0 left-0 z-50 border-b border-zinc-800/80 bg-[var(--dp-bg-base)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-6 lg:px-10">
          <div className="flex flex-1 items-center">
            <Link to="/" className="inline-flex items-center">
              <DevPulseLogo size="sm" />
            </Link>
          </div>

          <nav
            aria-label="Primary"
            className="hidden items-center justify-center gap-2 text-sm md:flex"
          >
            <a
              href="#features"
              className="rounded-lg px-3.5 py-1.5 font-medium text-slate-300 transition-all hover:bg-emerald-500/10 hover:text-emerald-400 hover:drop-shadow-[0_0_10px_rgba(52,211,153,0.55)]"
            >
              Features
            </a>
            <a
              href="#instant-check"
              className="rounded-lg px-3.5 py-1.5 font-medium text-slate-300 transition-all hover:bg-emerald-500/10 hover:text-emerald-400 hover:drop-shadow-[0_0_10px_rgba(52,211,153,0.55)]"
            >
              Instant Check
            </a>
            <a
              href="#architecture"
              className="rounded-lg px-3.5 py-1.5 font-medium text-slate-300 transition-all hover:bg-emerald-500/10 hover:text-emerald-400 hover:drop-shadow-[0_0_10px_rgba(52,211,153,0.55)]"
            >
              Architecture
            </a>
          </nav>

          <div className="flex flex-1 items-center justify-end gap-2.5 sm:gap-3">
            {dashboardPath ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-xs font-semibold text-zinc-950 shadow-sm shadow-emerald-500/25 transition hover:from-emerald-400 hover:to-cyan-400 sm:text-sm"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-white sm:text-sm"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 shadow-sm shadow-emerald-500/25 transition hover:from-emerald-400 hover:to-cyan-400 sm:text-sm"
                >
                  Get Started
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 pt-18">
        {/* Logo-First Centered Hero */}
        <section className="mx-auto max-w-5xl px-4 pb-16 pt-12 text-center sm:px-6 sm:pt-16">
          <div className="flex flex-col items-center">
            <div className="relative mb-6">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-full bg-emerald-500/20 blur-2xl"
              />
              <div className="relative">
                <DevPulseLogo size="xl" showText={false} />
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
              Real-Time API Uptime, Latency &amp; Root-Cause Health
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
              Know what failed, why it failed, and{' '}
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                how to fix it.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Monitor critical endpoints continuously, inspect live millisecond response times, and
              pinpoint exact failure causes with guided fixes before your users notice.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              {dashboardPath ? (
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-cyan-400"
                >
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleFocusInstantCheck}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-400 hover:to-cyan-400"
                >
                  Start Monitoring Free
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <a
                href="#instant-check"
                onClick={(event) => {
                  event.preventDefault()
                  handleFocusInstantCheck()
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-6 py-3 text-sm font-semibold text-zinc-100 transition hover:border-emerald-500/40 hover:bg-zinc-900 hover:text-emerald-300"
              >
                <FlaskConical className="h-4 w-4 text-emerald-400" />
                Try Instant Check
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />5 Free Instant Checks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                HTTP 2xx / 4xx / 5xx Diagnostics
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Google OAuth2 & Role Dashboards
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Zero Credit Card Required
              </span>
            </div>
          </div>
        </section>

        {/* Centered Interactive Instant API Check */}
        <section
          id="instant-check"
          ref={instantSectionRef}
          className="mx-auto max-w-4xl scroll-mt-24 px-4 pb-20 sm:px-6"
        >
          <div
            className={`rounded-2xl bg-gradient-to-b from-emerald-500/35 via-zinc-800/80 to-zinc-800/90 p-[1px] transition-all duration-500 ${
              highlightInstantCheck
                ? 'ring-2 ring-emerald-400/75 shadow-[0_0_56px_-10px_rgba(16,185,129,0.6)]'
                : 'shadow-[0_24px_64px_-20px_rgba(16,185,129,0.28)]'
            }`}
          >
            <div className="rounded-[15px] bg-[#111318]/95 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8">
              <FreeTrialPanel
                urlInputRef={instantUrlInputRef}
                onSignInClick={() => navigate('/login')}
              />
            </div>
          </div>
        </section>

        {/* Flat-Aligned Trace Showcase + Core Capabilities */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-20 sm:px-6">
          <div className="mb-8 max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">
              Observability Engine
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
              Real-time endpoint diagnostics built for clarity.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Built for engineering teams that need accurate HTTP health telemetry, instant spike
              visibility, and root-cause remediation without noisy dashboards.
            </p>
          </div>

          <div className="space-y-8">
            {/* Live Request Trace & Root-Cause Engine */}
            <MonitoringAnimation />

            {/* 3 Capability Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {CAPABILITIES.map(({ icon: Icon, title, description, accent }) => (
                <div
                  key={title}
                  className="rounded-xl border border-zinc-800/90 bg-[#111318]/90 p-5 transition hover:border-zinc-700"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-zinc-100">{title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Architecture / How It Works */}
        <section id="architecture" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-24 sm:px-6">
          <div className="rounded-2xl border border-zinc-800/90 bg-[#101216]/90 p-6 sm:p-10">
            <div className="flex flex-col justify-between gap-4 border-b border-zinc-800/80 pb-6 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-400">
                  Architecture Flow
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
                  From scheduled probe to verified resolution
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 text-xs text-zinc-400">
                <GitCommitHorizontal className="h-4 w-4 text-emerald-400" />
                End-to-end automated health verification
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {PIPELINE_STEPS.map(({ step, icon: Icon, title, detail }) => (
                <div
                  key={step}
                  className="relative rounded-xl border border-zinc-800 bg-[#09090B]/70 p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-zinc-500">
                      STEP {step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-zinc-100">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{detail}</p>
                </div>
              ))}
            </div>

            {/* Bottom Callout */}
            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-zinc-100">
                  Ready to monitor your APIs continuously?
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Create a free workspace or sign in with Google in seconds.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-zinc-600 hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  to={dashboardPath || '/register'}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
                >
                  {dashboardPath ? 'Open Dashboard' : 'Create Account'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Structured Multi-Column SaaS Footer */}
      <footer className="relative z-10 border-t border-zinc-800/80 bg-[#09090B]/95">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <DevPulseLogo size="sm" />
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-zinc-400">
                Real-time API uptime, latency monitoring, and diagnostic telemetry built to keep
                modern services reliable and observable.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Platform
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-zinc-400">
                <li>
                  <a href="#features" className="transition hover:text-emerald-300">
                    Capabilities
                  </a>
                </li>
                <li>
                  <a href="#instant-check" className="transition hover:text-emerald-300">
                    Instant API Check
                  </a>
                </li>
                <li>
                  <a href="#architecture" className="transition hover:text-emerald-300">
                    Architecture Flow
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Account
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-zinc-400">
                <li>
                  <Link to="/login" className="transition hover:text-emerald-300">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="transition hover:text-emerald-300">
                    Create Free Account
                  </Link>
                </li>
                <li>
                  <Link to="/forgot-password" className="transition hover:text-emerald-300">
                    Reset Password
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-zinc-800/80 pt-6 text-xs text-zinc-500 sm:flex-row">
            <p>© {new Date().getFullYear()} DevPulse. All rights reserved.</p>
            <p className="font-mono text-[11px] text-zinc-500">
              API Uptime · Latency Telemetry · Root-Cause Diagnostics
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
