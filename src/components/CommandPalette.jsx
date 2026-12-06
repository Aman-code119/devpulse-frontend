import {
  ArrowRight,
  Bell,
  Command,
  FlaskConical,
  Globe,
  Grid,
  LayoutDashboard,
  Search,
  SlidersHorizontal,
  UserCircle,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  SURFACE_FINISHES,
  WORKSPACE_MODES,
  useUiPreferences,
} from '../context/UiPreferencesContext'

export default function CommandPalette() {
  const navigate = useNavigate()
  const { role } = useAuth()
  const {
    preferences,
    accent,
    isCommandPaletteOpen,
    closeCommandPalette,
    setWorkspaceMode,
    setBackgroundSurface,
    toggleGridBackground,
    openCustomizer,
  } = useUiPreferences()

  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!isCommandPaletteOpen) return undefined
    const handleEsc = (e) => {
      if (e.key === 'Escape') closeCommandPalette()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isCommandPaletteOpen, closeCommandPalette])

  const commands = useMemo(() => {
    const navCommands =
      role === 'ADMIN'
        ? [
            { id: 'nav-admin-dash', group: 'Navigate', label: 'Admin Dashboard', icon: LayoutDashboard, run: () => navigate('/admin/dashboard') },
            { id: 'nav-my-apis', group: 'Navigate', label: 'My Monitored APIs', icon: Globe, run: () => navigate('/user/apis') },
            { id: 'nav-my-alerts', group: 'Navigate', label: 'My Alerts', icon: Bell, run: () => navigate('/user/alerts') },
            { id: 'nav-users', group: 'Navigate', label: 'User Management', icon: Users, run: () => navigate('/admin/users') },
            { id: 'nav-trials', group: 'Navigate', label: 'Trial Activity', icon: FlaskConical, run: () => navigate('/admin/trials') },
            { id: 'nav-profile', group: 'Navigate', label: 'Profile', icon: UserCircle, run: () => navigate('/profile') },
          ]
        : [
            { id: 'nav-user-dash', group: 'Navigate', label: 'User Dashboard', icon: LayoutDashboard, run: () => navigate('/user/dashboard') },
            { id: 'nav-apis', group: 'Navigate', label: 'Monitoring APIs', icon: Globe, run: () => navigate('/user/apis') },
            { id: 'nav-alerts', group: 'Navigate', label: 'Alerts', icon: Bell, run: () => navigate('/user/alerts') },
            { id: 'nav-profile', group: 'Navigate', label: 'Profile', icon: UserCircle, run: () => navigate('/profile') },
          ]

    const modeCommands = Object.entries(WORKSPACE_MODES).map(([key, mode]) => ({
      id: `mode-${key}`,
      group: 'Workspace Mode',
      label: `Switch to ${mode.label}`,
      active: preferences.workspaceMode === key,
      icon: Command,
      run: () => setWorkspaceMode(key),
    }))

    const surfaceCommands = Object.entries(SURFACE_FINISHES).map(([key, surface]) => ({
      id: `surface-${key}`,
      group: 'Surface Finish',
      label: `Surface: ${surface.label}`,
      active: preferences.backgroundSurface === key,
      icon: SlidersHorizontal,
      run: () => setBackgroundSurface(key),
    }))

    const utilCommands = [
      {
        id: 'toggle-grid',
        group: 'Workspace',
        label: `${preferences.showGridBackground ? 'Disable' : 'Enable'} Subtle Grid Background`,
        icon: Grid,
        run: toggleGridBackground,
      },
      {
        id: 'open-customizer',
        group: 'Workspace',
        label: 'Open Workspace Customizer Drawer',
        icon: SlidersHorizontal,
        run: openCustomizer,
      },
    ]

    return [...navCommands, ...modeCommands, ...surfaceCommands, ...utilCommands]
  }, [
    role,
    navigate,
    preferences.workspaceMode,
    preferences.backgroundSurface,
    preferences.showGridBackground,
    setWorkspaceMode,
    setBackgroundSurface,
    toggleGridBackground,
    openCustomizer,
  ])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) || cmd.group.toLowerCase().includes(q)
    )
  }, [commands, query])

  if (!isCommandPaletteOpen) return null

  const execute = (cmd) => {
    cmd.run()
    setQuery('')
    closeCommandPalette()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <div
        aria-hidden="true"
        onClick={closeCommandPalette}
        className="fixed inset-0 bg-black/65 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
        className="dp-surface relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border shadow-2xl shadow-black/70"
      >
        <div className="dp-border flex items-center gap-3 border-b px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && filtered.length > 0) {
                e.preventDefault()
                execute(filtered[0])
              }
            }}
            placeholder="Jump to page, switch workspace mode, change surface..."
            className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={closeCommandPalette}
            aria-label="Close command palette"
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">
              No matching commands found.
            </div>
          ) : (
            <div className="space-y-1">
              {filtered.map((cmd) => {
                const Icon = cmd.icon
                return (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => execute(cmd)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition hover:bg-zinc-800/70"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${cmd.active ? accent.text : 'text-zinc-400'}`} />
                      <span className="font-medium text-zinc-100">{cmd.label}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      {cmd.active && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${accent.softBg} ${accent.text}`}
                        >
                          Active
                        </span>
                      )}
                      <span className="font-mono text-[10px] text-zinc-500">{cmd.group}</span>
                      <ArrowRight className="h-3 w-3 text-zinc-600" />
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="dp-border flex items-center justify-between border-t bg-zinc-950/60 px-4 py-2 text-[11px] text-zinc-500">
          <span>Enter to run · Esc to close</span>
          <span className="font-mono">Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  )
}
