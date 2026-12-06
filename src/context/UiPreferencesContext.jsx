import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const UI_PREFERENCES_KEY = 'devpulse_ui_preferences'

export const SURFACE_FINISHES = {
  obsidian: {
    label: 'Matte Obsidian',
    defaultAccent: 'emerald',
    canvas: '#09090B',
    surface: '#121215',
    elevated: '#18181B',
    border: '#27272A',
    glow: 'rgba(16, 185, 129, 0.14)',
    surfaceClass: 'dp-surface',
  },
  titanium: {
    label: 'Brushed Titanium',
    defaultAccent: 'silver',
    canvas: '#141619',
    surface: '#1B1E23',
    elevated: '#22262C',
    border: '#2F343D',
    glow: 'rgba(203, 213, 225, 0.12)',
    surfaceClass: 'dp-surface-titanium',
  },
  glass: {
    label: 'Frosted Glass',
    defaultAccent: 'cyan',
    canvas: '#0B1120',
    surface: 'rgba(17, 24, 39, 0.65)',
    elevated: 'rgba(15, 23, 42, 0.72)',
    border: 'rgba(255, 255, 255, 0.1)',
    glow: 'rgba(6, 182, 212, 0.15)',
    surfaceClass: 'dp-surface-glass',
  },
}

export const WORKSPACE_MODES = {
  executive: {
    label: 'Executive View',
    description: 'Spacious cards for uptime, latency summary, and incident highlights.',
  },
  devops: {
    label: 'Debug / DevOps',
    description: 'High-density terminal rows with codes, latencies, and timestamps.',
  },
  warroom: {
    label: 'Incident War-Room',
    description: 'Filters out healthy checks to spotlight failing or slow endpoints.',
  },
}

export const ACCENT_THEMES = {
  emerald: {
    label: 'Emerald',
    hex: '#10B981',
    swatch: 'bg-emerald-500',
    bg: 'bg-emerald-600',
    bgHover: 'hover:bg-emerald-500',
    softBg: 'bg-emerald-500/12',
    text: 'text-emerald-400',
    textHover: 'hover:text-emerald-300',
    border: 'border-emerald-500/40',
    focusBorder: 'focus:border-emerald-500',
    focusRing: 'focus:ring-emerald-500/20',
    activeNav: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30',
    shadow: 'shadow-emerald-600/25',
    glowBorder: 'hover:border-emerald-500/40 shadow-[0_0_24px_-10px_rgba(16,185,129,0.35)]',
  },
  blue: {
    label: 'Blue',
    hex: '#3B82F6',
    swatch: 'bg-blue-500',
    bg: 'bg-blue-600',
    bgHover: 'hover:bg-blue-500',
    softBg: 'bg-blue-500/12',
    text: 'text-blue-400',
    textHover: 'hover:text-blue-300',
    border: 'border-blue-500/40',
    focusBorder: 'focus:border-blue-500',
    focusRing: 'focus:ring-blue-500/20',
    activeNav: 'bg-blue-500/12 text-blue-300 border-blue-500/30',
    shadow: 'shadow-blue-600/25',
    glowBorder: 'hover:border-blue-500/40 shadow-[0_0_24px_-10px_rgba(59,130,246,0.35)]',
  },
  silver: {
    label: 'Silver',
    hex: '#CBD5E1',
    swatch: 'bg-slate-300',
    bg: 'bg-slate-600',
    bgHover: 'hover:bg-slate-500',
    softBg: 'bg-slate-400/12',
    text: 'text-slate-300',
    textHover: 'hover:text-slate-100',
    border: 'border-slate-400/40',
    focusBorder: 'focus:border-slate-400',
    focusRing: 'focus:ring-slate-400/20',
    activeNav: 'bg-slate-400/12 text-slate-200 border-slate-400/30',
    shadow: 'shadow-slate-500/20',
    glowBorder: 'hover:border-slate-400/40 shadow-[0_0_24px_-10px_rgba(203,213,225,0.28)]',
  },
  cyan: {
    label: 'Cyan',
    hex: '#06B6D4',
    swatch: 'bg-cyan-500',
    bg: 'bg-cyan-600',
    bgHover: 'hover:bg-cyan-500',
    softBg: 'bg-cyan-500/12',
    text: 'text-cyan-400',
    textHover: 'hover:text-cyan-300',
    border: 'border-cyan-500/40',
    focusBorder: 'focus:border-cyan-500',
    focusRing: 'focus:ring-cyan-500/20',
    activeNav: 'bg-cyan-500/12 text-cyan-300 border-cyan-500/30',
    shadow: 'shadow-cyan-600/25',
    glowBorder: 'hover:border-cyan-500/40 shadow-[0_0_24px_-10px_rgba(6,182,212,0.35)]',
  },
  amber: {
    label: 'Amber',
    hex: '#F59E0B',
    swatch: 'bg-amber-500',
    bg: 'bg-amber-600',
    bgHover: 'hover:bg-amber-500',
    softBg: 'bg-amber-500/12',
    text: 'text-amber-400',
    textHover: 'hover:text-amber-300',
    border: 'border-amber-500/40',
    focusBorder: 'focus:border-amber-500',
    focusRing: 'focus:ring-amber-500/20',
    activeNav: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
    shadow: 'shadow-amber-600/25',
    glowBorder: 'hover:border-amber-500/40 shadow-[0_0_24px_-10px_rgba(245,158,11,0.35)]',
  },
  violet: {
    label: 'Violet',
    hex: '#8B5CF6',
    swatch: 'bg-violet-500',
    bg: 'bg-violet-600',
    bgHover: 'hover:bg-violet-500',
    softBg: 'bg-violet-500/12',
    text: 'text-violet-400',
    textHover: 'hover:text-violet-300',
    border: 'border-violet-500/40',
    focusBorder: 'focus:border-violet-500',
    focusRing: 'focus:ring-violet-500/20',
    activeNav: 'bg-violet-500/12 text-violet-300 border-violet-500/30',
    shadow: 'shadow-violet-600/25',
    glowBorder: 'hover:border-violet-500/40 shadow-[0_0_24px_-10px_rgba(139,92,246,0.35)]',
  },
}

export const FONT_SIZES = {
  small: { label: 'Small', rootPx: '14px' },
  default: { label: 'Default', rootPx: '15px' },
  large: { label: 'Large', rootPx: '16px' },
}

export const AUTO_REFRESH_OPTIONS = [
  { value: 5, label: 'Live 5s' },
  { value: 15, label: '15s' },
  { value: 30, label: '30s' },
  { value: 0, label: 'Paused' },
]

export const DASHBOARD_WIDGETS = [
  { key: 'uptimePercentage', label: 'Uptime Percentage' },
  { key: 'avgLatencyGraph', label: 'Average Latency Graph' },
  { key: 'httpStatusBreakdown', label: 'HTTP Status Breakdown' },
  { key: 'liveEndpointLogs', label: 'Live Endpoint Logs' },
]

export const ADMIN_OVERVIEW_OPTIONS = [
  { key: 'adminSystemSummary', label: 'System Summary Cards' },
  { key: 'adminMonitoringInsights', label: 'Admin Monitoring Insights' },
  { key: 'adminTrialQuickLinks', label: 'Trial Activity & Quick Links' },
]

export const DASHBOARD_STAT_CARDS = [
  { key: 'totalApis', label: 'Total APIs' },
  { key: 'activeApis', label: 'Active APIs' },
  { key: 'inActiveApis', label: 'Inactive APIs' },
  { key: 'upApis', label: 'Up APIs' },
  { key: 'downApis', label: 'Down APIs' },
  { key: 'totalAlerts', label: 'Total Alerts' },
  { key: 'openAlerts', label: 'Open Alerts' },
  { key: 'resolvedAlerts', label: 'Resolved Alerts' },
]

const DEFAULT_VISIBLE_CARDS = DASHBOARD_STAT_CARDS.reduce((acc, card) => {
  acc[card.key] = true
  return acc
}, {})

const DEFAULT_VISIBLE_WIDGETS = DASHBOARD_WIDGETS.reduce((acc, widget) => {
  acc[widget.key] = true
  return acc
}, {})

const DEFAULT_ADMIN_OVERVIEW = ADMIN_OVERVIEW_OPTIONS.reduce((acc, opt) => {
  acc[opt.key] = true
  return acc
}, {})

export const DEFAULT_UI_PREFERENCES = {
  workspaceMode: 'executive',
  backgroundSurface: 'obsidian',
  accentColor: 'emerald',
  density: 'comfortable',
  cardStyle: 'flat',
  fontSize: 'default',
  autoRefreshSeconds: 0,
  latencyThresholdMs: 300,
  showGridBackground: true,
  sidebarDefaultCollapsed: false,
  visibleStatCards: DEFAULT_VISIBLE_CARDS,
  visibleWidgets: DEFAULT_VISIBLE_WIDGETS,
  adminOverview: DEFAULT_ADMIN_OVERVIEW,
}

function loadPreferences() {
  try {
    const raw = localStorage.getItem(UI_PREFERENCES_KEY)
    if (!raw) return DEFAULT_UI_PREFERENCES
    const parsed = JSON.parse(raw)
    const refreshVal = Number(parsed?.autoRefreshSeconds)
    const thresholdVal = Number(parsed?.latencyThresholdMs)

    return {
      workspaceMode: WORKSPACE_MODES[parsed?.workspaceMode] ? parsed.workspaceMode : 'executive',
      backgroundSurface: SURFACE_FINISHES[parsed?.backgroundSurface]
        ? parsed.backgroundSurface
        : 'obsidian',
      accentColor: ACCENT_THEMES[parsed?.accentColor] ? parsed.accentColor : 'emerald',
      density: parsed?.density === 'compact' ? 'compact' : 'comfortable',
      cardStyle: parsed?.cardStyle === 'glow' ? 'glow' : 'flat',
      fontSize: FONT_SIZES[parsed?.fontSize] ? parsed.fontSize : 'default',
      autoRefreshSeconds: [0, 5, 15, 30].includes(refreshVal) ? refreshVal : 0,
      latencyThresholdMs:
        !Number.isNaN(thresholdVal) && thresholdVal >= 100 && thresholdVal <= 2000
          ? thresholdVal
          : 300,
      showGridBackground:
        typeof parsed?.showGridBackground === 'boolean' ? parsed.showGridBackground : true,
      sidebarDefaultCollapsed: Boolean(parsed?.sidebarDefaultCollapsed),
      visibleStatCards: {
        ...DEFAULT_VISIBLE_CARDS,
        ...(parsed?.visibleStatCards || {}),
      },
      visibleWidgets: {
        ...DEFAULT_VISIBLE_WIDGETS,
        ...(parsed?.visibleWidgets || {}),
      },
      adminOverview: {
        ...DEFAULT_ADMIN_OVERVIEW,
        ...(parsed?.adminOverview || {}),
      },
    }
  } catch {
    return DEFAULT_UI_PREFERENCES
  }
}

const UiPreferencesContext = createContext(null)

export function UiPreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(() => loadPreferences())
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(UI_PREFERENCES_KEY, JSON.stringify(preferences))
    } catch {
      // Ignore storage quota errors
    }

    const surface =
      SURFACE_FINISHES[preferences.backgroundSurface] || SURFACE_FINISHES.obsidian
    const root = document.documentElement
    root.style.setProperty('--dp-canvas', surface.canvas)
    root.style.setProperty('--dp-surface', surface.surface)
    root.style.setProperty('--dp-surface-elevated', surface.elevated)
    root.style.setProperty('--dp-border', surface.border)
    root.style.setProperty('--dp-glow', surface.glow)
    root.style.fontSize = (FONT_SIZES[preferences.fontSize] || FONT_SIZES.default).rootPx
  }, [preferences])

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setIsCommandPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const setWorkspaceMode = useCallback((workspaceMode) => {
    if (!WORKSPACE_MODES[workspaceMode]) return
    setPreferences((prev) => ({
      ...prev,
      workspaceMode,
      density: workspaceMode === 'devops' ? 'compact' : prev.density,
    }))
  }, [])

  const setBackgroundSurface = useCallback((backgroundSurface) => {
    const theme = SURFACE_FINISHES[backgroundSurface]
    if (!theme) return
    setPreferences((prev) => ({
      ...prev,
      backgroundSurface,
      accentColor: theme.defaultAccent || prev.accentColor,
    }))
  }, [])

  const setAccentColor = useCallback((accentColor) => {
    if (!ACCENT_THEMES[accentColor]) return
    setPreferences((prev) => ({ ...prev, accentColor }))
  }, [])

  const setDensity = useCallback((density) => {
    if (density !== 'comfortable' && density !== 'compact') return
    setPreferences((prev) => ({ ...prev, density }))
  }, [])

  const setCardStyle = useCallback((cardStyle) => {
    if (cardStyle !== 'flat' && cardStyle !== 'glow') return
    setPreferences((prev) => ({ ...prev, cardStyle }))
  }, [])

  const setFontSize = useCallback((fontSize) => {
    if (!FONT_SIZES[fontSize]) return
    setPreferences((prev) => ({ ...prev, fontSize }))
  }, [])

  const setAutoRefreshSeconds = useCallback((seconds) => {
    const val = Number(seconds)
    if (![0, 5, 15, 30].includes(val)) return
    setPreferences((prev) => ({ ...prev, autoRefreshSeconds: val }))
  }, [])

  const setLatencyThresholdMs = useCallback((ms) => {
    const val = Number(ms)
    if (Number.isNaN(val) || val < 100 || val > 2000) return
    setPreferences((prev) => ({ ...prev, latencyThresholdMs: val }))
  }, [])

  const toggleGridBackground = useCallback(() => {
    setPreferences((prev) => ({ ...prev, showGridBackground: !prev.showGridBackground }))
  }, [])

  const setSidebarDefaultCollapsed = useCallback((sidebarDefaultCollapsed) => {
    setPreferences((prev) => ({
      ...prev,
      sidebarDefaultCollapsed: Boolean(sidebarDefaultCollapsed),
    }))
  }, [])

  const toggleStatCard = useCallback((cardKey) => {
    setPreferences((prev) => ({
      ...prev,
      visibleStatCards: {
        ...prev.visibleStatCards,
        [cardKey]: !prev.visibleStatCards[cardKey],
      },
    }))
  }, [])

  const toggleWidget = useCallback((widgetKey) => {
    setPreferences((prev) => ({
      ...prev,
      visibleWidgets: {
        ...prev.visibleWidgets,
        [widgetKey]: !prev.visibleWidgets[widgetKey],
      },
    }))
  }, [])

  const toggleAdminOverview = useCallback((optionKey) => {
    setPreferences((prev) => ({
      ...prev,
      adminOverview: {
        ...prev.adminOverview,
        [optionKey]: !prev.adminOverview[optionKey],
      },
    }))
  }, [])

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_UI_PREFERENCES)
  }, [])

  const openCustomizer = useCallback(() => setIsCustomizerOpen(true), [])
  const closeCustomizer = useCallback(() => setIsCustomizerOpen(false), [])
  const openCommandPalette = useCallback(() => setIsCommandPaletteOpen(true), [])
  const closeCommandPalette = useCallback(() => setIsCommandPaletteOpen(false), [])

  const value = useMemo(() => {
    const accent = ACCENT_THEMES[preferences.accentColor] || ACCENT_THEMES.emerald
    const surface =
      SURFACE_FINISHES[preferences.backgroundSurface] || SURFACE_FINISHES.obsidian
    const isCompact = preferences.density === 'compact' || preferences.workspaceMode === 'devops'
    const baseSurface = surface.surfaceClass || 'dp-surface'
    const cardSurfaceClass =
      preferences.cardStyle === 'glow'
        ? `${baseSurface} border transition ${accent.glowBorder}`
        : `${baseSurface} border transition hover:border-zinc-700/80`

    return {
      preferences,
      accent,
      surface,
      isCompact,
      cardSurfaceClass,
      isCustomizerOpen,
      isCommandPaletteOpen,
      openCustomizer,
      closeCustomizer,
      openCommandPalette,
      closeCommandPalette,
      setWorkspaceMode,
      setBackgroundSurface,
      setAccentColor,
      setDensity,
      setCardStyle,
      setFontSize,
      setAutoRefreshSeconds,
      setLatencyThresholdMs,
      toggleGridBackground,
      setSidebarDefaultCollapsed,
      toggleStatCard,
      toggleWidget,
      toggleAdminOverview,
      resetPreferences,
    }
  }, [
    preferences,
    isCustomizerOpen,
    isCommandPaletteOpen,
    openCustomizer,
    closeCustomizer,
    openCommandPalette,
    closeCommandPalette,
    setWorkspaceMode,
    setBackgroundSurface,
    setAccentColor,
    setDensity,
    setCardStyle,
    setFontSize,
    setAutoRefreshSeconds,
    setLatencyThresholdMs,
    toggleGridBackground,
    setSidebarDefaultCollapsed,
    toggleStatCard,
    toggleWidget,
    toggleAdminOverview,
    resetPreferences,
  ])

  return <UiPreferencesContext.Provider value={value}>{children}</UiPreferencesContext.Provider>
}

export function useUiPreferences() {
  const context = useContext(UiPreferencesContext)
  if (!context) {
    throw new Error('useUiPreferences must be used within a UiPreferencesProvider')
  }
  return context
}
