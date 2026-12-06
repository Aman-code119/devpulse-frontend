import {
  Activity,
  Bell,
  ChevronLeft,
  ChevronRight,
  Command,
  FlaskConical,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  SlidersHorizontal,
  User,
  UserCircle,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { WORKSPACE_MODES, useUiPreferences } from '../context/UiPreferencesContext'
import CommandPalette from './CommandPalette'
import DevPulseLogo from './DevPulseLogo'
import UiCustomizerDrawer from './UiCustomizerDrawer'

const USER_NAV_ITEMS = [
  { to: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/user/apis', label: 'Monitoring APIs', icon: Globe },
  { to: '/user/alerts', label: 'Alerts', icon: Bell },
  { to: '/profile', label: 'Profile', icon: UserCircle },
]

const ADMIN_NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/user/apis', label: 'My Monitored APIs', icon: Globe },
  { to: '/user/alerts', label: 'My Alerts', icon: Bell },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/trials', label: 'Trial Activity', icon: FlaskConical },
  { to: '/profile', label: 'Profile', icon: UserCircle },
]

export default function AppLayout({ title, subtitle, actions, children }) {
  const { user, role, logout } = useAuth()
  const {
    preferences,
    surface,
    isCompact,
    openCustomizer,
    openCommandPalette,
  } = useUiPreferences()
  const navigate = useNavigate()

  const [collapsed, setCollapsed] = useState(preferences.sidebarDefaultCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    setCollapsed(preferences.sidebarDefaultCollapsed)
  }, [preferences.sidebarDefaultCollapsed])

  const isAdmin = role === 'ADMIN'
  const navItems = isAdmin ? ADMIN_NAV_ITEMS : USER_NAV_ITEMS
  const sidebarSurface = surface.surfaceClass || 'dp-surface'

  // Role-distinct visual identity: ADMIN = Command Center (amber/violet), USER = Developer Workspace (emerald/cyan)
  const roleNavActiveClass = isAdmin
    ? 'border-amber-500/35 bg-gradient-to-r from-amber-500/15 to-violet-500/10 text-amber-300'
    : 'border-emerald-500/30 bg-gradient-to-r from-emerald-500/15 to-cyan-500/10 text-emerald-300'

  const roleBadgeClass = isAdmin
    ? 'border border-amber-500/35 bg-gradient-to-r from-amber-500/15 to-violet-500/15 text-amber-300'
    : 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'

  const handleLogout = async () => {
    setLoggingOut(true)
    navigate('/', { replace: true })
    await logout()
  }

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1 px-2.5 py-4">
      {navItems.map((item) => {
        const Icon = item.icon
        const showLabel = isMobile || !collapsed
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => isMobile && setMobileOpen(false)}
            title={!showLabel ? item.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? roleNavActiveClass
                  : 'border-transparent text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-100'
              } ${!showLabel ? 'justify-center px-2' : ''}`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {showLabel && <span className="truncate">{item.label}</span>}
          </NavLink>
        )
      })}
    </nav>
  )

  return (
    <div className="dp-canvas relative flex min-h-screen text-zinc-100 lg:h-screen lg:overflow-hidden">
      {/* Optional Architectural Grid + Role-Tinted Top Ambient Glow */}
      {preferences.showGridBackground && (
        <div
          aria-hidden="true"
          className="dp-grid-bg pointer-events-none fixed inset-0 opacity-45"
        />
      )}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 h-80 ${
          isAdmin
            ? 'bg-[radial-gradient(60%_50%_at_50%_0%,rgba(245,158,11,0.12)_0%,rgba(139,92,246,0.06)_50%,transparent_100%)]'
            : 'dp-ambient-glow'
        }`}
      />

      {/* Fixed Desktop Sidebar */}
      <aside
        className={`${sidebarSurface} relative z-10 hidden h-full shrink-0 flex-col overflow-y-auto border-r transition-all duration-200 lg:flex ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {/* Brand Row + Collapse / Expand Toggle */}
        <div
          className={`dp-border flex h-16 items-center border-b px-3 ${
            collapsed ? 'justify-between gap-1' : 'justify-between px-4'
          }`}
        >
          <DevPulseLogo size={collapsed ? 'sm' : 'md'} showText={!collapsed} />

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Role Identity Strip */}
        {!collapsed && (
          <div className="dp-border border-b px-4 py-2">
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                isAdmin ? 'text-amber-300' : 'text-emerald-400'
              }`}
            >
              {isAdmin ? <Shield className="h-3 w-3 text-violet-400" /> : <User className="h-3 w-3 text-cyan-400" />}
              {isAdmin ? 'Command Center' : 'Developer Workspace'}
            </span>
          </div>
        )}

        {renderNavLinks(false)}

        {!collapsed && (
          <div className="dp-border border-t px-4 py-3 text-[11px] text-zinc-500">
            Mode:{' '}
            <span className="font-medium text-zinc-300">
              {WORKSPACE_MODES[preferences.workspaceMode]?.label || 'Executive View'}
            </span>
          </div>
        )}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/60"
          />
          <aside className={`${sidebarSurface} relative z-10 flex h-full w-64 flex-col border-r`}>
            <div className="dp-border flex h-16 items-center justify-between border-b px-4">
              <DevPulseLogo size="md" showText />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="dp-border border-b px-4 py-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                  isAdmin ? 'text-amber-300' : 'text-emerald-400'
                }`}
              >
                {isAdmin ? 'Command Center' : 'Developer Workspace'}
              </span>
            </div>
            {renderNavLinks(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col lg:h-full lg:overflow-y-auto">
        {/* Top Navbar */}
        <header className="dp-border sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b bg-zinc-950/75 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="dp-surface rounded-lg border p-2 text-zinc-300 hover:bg-zinc-800 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight text-zinc-100 sm:text-lg">
                {title}
              </h1>
              <p className="hidden truncate text-xs text-zinc-400 sm:block">
                <span className={isAdmin ? 'text-amber-400/90' : 'text-emerald-400/90'}>
                  {isAdmin ? 'Command Center' : 'Developer Workspace'}
                </span>
                {subtitle ? ` · ${subtitle}` : ''}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {preferences.autoRefreshSeconds > 0 && (
              <span
                title={`Polling active every ${preferences.autoRefreshSeconds}s`}
                className="hidden items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 sm:inline-flex"
              >
                <Activity className="h-3 w-3 animate-pulse" />
                Live {preferences.autoRefreshSeconds}s
              </span>
            )}

            <button
              type="button"
              onClick={openCommandPalette}
              title="Open Command Palette (Ctrl+K / Cmd+K)"
              className="dp-surface inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800/80"
            >
              <Command className="h-3 w-3 text-zinc-400" />
              <span>⌘K</span>
            </button>

            <button
              type="button"
              onClick={openCustomizer}
              className="dp-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800/80"
            >
              <SlidersHorizontal
                className={`h-3.5 w-3.5 ${isAdmin ? 'text-amber-400' : 'text-emerald-400'}`}
              />
              <span className="hidden sm:inline">Customize UI</span>
            </button>

            <div className="dp-surface hidden items-center gap-2 rounded-lg border px-3 py-1.5 md:flex">
              {user?.email && (
                <span className="max-w-[160px] truncate text-xs text-zinc-300">{user.email}</span>
              )}
              <span
                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold ${roleBadgeClass}`}
              >
                {isAdmin ? <Shield className="h-3 w-3" /> : <User className="h-3 w-3" />}
                {role}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="dp-surface inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800/80 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5 text-zinc-400" />
              <span className="hidden sm:inline">{loggingOut ? 'Logging out...' : 'Logout'}</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main
          className={`mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 ${
            isCompact ? 'py-4' : 'py-6'
          }`}
        >
          {actions && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">{actions}</div>
          )}
          {children}
        </main>
      </div>

      {/* Live-Preview Workspace Customizer & Command Palette */}
      <UiCustomizerDrawer />
      <CommandPalette />
    </div>
  )
}
