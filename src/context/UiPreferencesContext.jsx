import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'

const UI_PREFERENCES_PREFIX = 'devpulse_ui_theme'

function getPreferencesStorageKey({ isAuthenticated, role, user }) {
  if (!isAuthenticated || !user) return null
  const normalizedRole = String(role || user.role || 'USER')
    .trim()
    .toUpperCase()
  const identity = String(user.email || user.id || user.Id || 'default')
    .trim()
    .toLowerCase()
  return `${UI_PREFERENCES_PREFIX}_${normalizedRole}_${identity}`
}

export const COLOR_THEMES = {
  emerald_cyber: {
    id: 'emerald_cyber',
    label: 'Emerald Cyber',
    subtitle: 'Default · Obsidian + Emerald & Cyan',
    bgBase: '#070B12',
    surface: '#0D131F',
    elevated: '#131C2E',
    border: '#1E293B',
    accent: '#10B981',
    accentSecondary: '#06B6D4',
    glowRgb: '16, 185, 129',
    accentThemeKey: 'emerald',
  },
  midnight_sapphire: {
    id: 'midnight_sapphire',
    label: 'Midnight Sapphire',
    subtitle: 'Linear / Stripe · Navy + Electric Blue',
    bgBase: '#070C18',
    surface: '#0E1526',
    elevated: '#162038',
    border: '#1E2D4A',
    accent: '#3B82F6',
    accentSecondary: '#818CF8',
    glowRgb: '59, 130, 246',
    accentThemeKey: 'blue',
  },
  obsidian_violet: {
    id: 'obsidian_violet',
    label: 'Obsidian Violet',
    subtitle: 'Raycast / Datadog · Carbon + Neon Violet',
    bgBase: '#090712',
    surface: '#110D1F',
    elevated: '#1A1430',
    border: '#2A2047',
    accent: '#A855F7',
    accentSecondary: '#EC4899',
    glowRgb: '168, 85, 247',
    accentThemeKey: 'violet',
  },
  solar_terminal: {
    id: 'solar_terminal',
    label: 'Solar Terminal',
    subtitle: 'Grafana / Bloomberg · Charcoal + Amber Gold',
    bgBase: '#0A0A0D',
    surface: '#131318',
    elevated: '#1B1B22',
    border: '#2A2A35',
    accent: '#F59E0B',
    accentSecondary: '#10B981',
    glowRgb: '245, 158, 11',
    accentThemeKey: 'amber',
  },
  arctic_contrast: {
    id: 'arctic_contrast',
    label: 'Arctic Ultra-Contrast',
    subtitle: 'Maximum Readability · Deep Slate + Cyan',
    bgBase: '#05080E',
    surface: '#0B111C',
    elevated: '#111929',
    border: '#334155',
    accent: '#22D3EE',
    accentSecondary: '#F8FAFC',
    glowRgb: '34, 211, 238',
    accentThemeKey: 'cyan',
  },
}

export const AMBIENT_GLOW_LEVELS = {
  subtle: { id: 'subtle', label: 'Subtle', alpha: 0.14 },
  vivid: { id: 'vivid', label: 'Vivid', alpha: 0.28 },
  off: { id: 'off', label: 'Off', alpha: 0 },
}

export const CARD_SURFACE_STYLES = {
  elevated: {
    id: 'elevated',
    label: 'Elevated Dark',
    surfaceClass: 'dp-surface-elevated-card',
  },
  glass: {
    id: 'glass',
    label: 'Glassmorphic',
    surfaceClass: 'dp-surface-glass',
  },
  bordered: {
    id: 'bordered',
    label: 'Crisp Bordered',
    surfaceClass: 'dp-surface',
  },
}

// Legacy compatibility exports (non-destructive)
export const SURFACE_FINISHES = Object.fromEntries(
  Object.entries(COLOR_THEMES).map(([k, t]) => [
    k,
    { label: t.label, canvas: t.bgBase, surfaceClass: 'dp-surface' },
  ])
)

export const WORKSPACE_MODES = {
  executive: {
    label: 'Executive View',
    description: 'Clean high-clarity observability dashboard.',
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
    glowBorder: 'hover:border-emerald-500/40',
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
    glowBorder: 'hover:border-blue-500/40',
  },
  cyan: {
    label: 'Cyan',
    hex: '#22D3EE',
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
    glowBorder: 'hover:border-cyan-500/40',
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
    glowBorder: 'hover:border-amber-500/40',
  },
  violet: {
    label: 'Violet',
    hex: '#A855F7',
    swatch: 'bg-purple-500',
    bg: 'bg-purple-600',
    bgHover: 'hover:bg-purple-500',
    softBg: 'bg-purple-500/12',
    text: 'text-purple-400',
    textHover: 'hover:text-purple-300',
    border: 'border-purple-500/40',
    focusBorder: 'focus:border-purple-500',
    focusRing: 'focus:ring-purple-500/20',
    activeNav: 'bg-purple-500/12 text-purple-300 border-purple-500/30',
    shadow: 'shadow-purple-600/25',
    glowBorder: 'hover:border-purple-500/40',
  },
}

export const AUTO_REFRESH_OPTIONS = [
  { value: 5, label: 'Live 5s' },
  { value: 15, label: '15s' },
  { value: 30, label: '30s' },
  { value: 0, label: 'Paused' },
]

export const DEFAULT_UI_PREFERENCES = {
  colorTheme: 'emerald_cyber',
  ambientGlow: 'subtle',
  cardSurfaceStyle: 'elevated',
  showGridBackground: true,
  autoRefreshSeconds: 0,
  latencyThresholdMs: 300,
  sidebarDefaultCollapsed: false,
  workspaceMode: 'executive',
  visibleStatCards: {},
  visibleWidgets: {},
  adminOverview: {},
}

function loadPreferences(storageKey) {
  if (!storageKey) return DEFAULT_UI_PREFERENCES
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return DEFAULT_UI_PREFERENCES
    const parsed = JSON.parse(raw)
    const refreshVal = Number(parsed?.autoRefreshSeconds)
    const thresholdVal = Number(parsed?.latencyThresholdMs)

    return {
      ...DEFAULT_UI_PREFERENCES,
      colorTheme: COLOR_THEMES[parsed?.colorTheme] ? parsed.colorTheme : 'emerald_cyber',
      ambientGlow: AMBIENT_GLOW_LEVELS[parsed?.ambientGlow] ? parsed.ambientGlow : 'subtle',
      cardSurfaceStyle: CARD_SURFACE_STYLES[parsed?.cardSurfaceStyle]
        ? parsed.cardSurfaceStyle
        : 'elevated',
      showGridBackground:
        typeof parsed?.showGridBackground === 'boolean' ? parsed.showGridBackground : true,
      autoRefreshSeconds: [0, 5, 15, 30].includes(refreshVal) ? refreshVal : 0,
      latencyThresholdMs:
        !Number.isNaN(thresholdVal) && thresholdVal >= 100 && thresholdVal <= 2000
          ? thresholdVal
          : 300,
      sidebarDefaultCollapsed: Boolean(parsed?.sidebarDefaultCollapsed),
      workspaceMode: 'executive',
      visibleStatCards: {},
      visibleWidgets: {},
      adminOverview: {},
    }
  } catch {
    return DEFAULT_UI_PREFERENCES
  }
}

const UiPreferencesContext = createContext(null)

export function UiPreferencesProvider({ children }) {
  const { isAuthenticated, role, user } = useAuth()
  const storageKey = useMemo(
    () => getPreferencesStorageKey({ isAuthenticated, role, user }),
    [isAuthenticated, role, user]
  )

  const [prefState, setPrefState] = useState(() => ({
    key: storageKey,
    prefs: loadPreferences(storageKey),
  }))
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)

  const preferences = useMemo(
    () => (prefState.key === storageKey ? prefState.prefs : loadPreferences(storageKey)),
    [prefState, storageKey]
  )

  useEffect(() => {
    const theme = COLOR_THEMES[preferences.colorTheme] || COLOR_THEMES.emerald_cyber
    const glow = AMBIENT_GLOW_LEVELS[preferences.ambientGlow] || AMBIENT_GLOW_LEVELS.subtle
    const root = document.documentElement

    root.style.setProperty('--dp-bg-base', theme.bgBase)
    root.style.setProperty('--dp-canvas', theme.bgBase)
    root.style.setProperty('--dp-surface', theme.surface)
    root.style.setProperty('--dp-surface-elevated', theme.elevated)
    root.style.setProperty('--dp-border', theme.border)
    root.style.setProperty('--dp-accent', theme.accent)
    root.style.setProperty('--dp-accent-secondary', theme.accentSecondary)
    root.style.setProperty('--dp-glow', `rgba(${theme.glowRgb}, ${glow.alpha})`)
  }, [preferences])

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

  const updatePreferences = useCallback(
    (updater) => {
      setPrefState((prev) => {
        const currentPrefs = prev.key === storageKey ? prev.prefs : loadPreferences(storageKey)
        const nextPrefs = typeof updater === 'function' ? updater(currentPrefs) : updater
        if (storageKey) {
          try {
            localStorage.setItem(storageKey, JSON.stringify(nextPrefs))
          } catch {
            // Ignore storage quota errors
          }
        }
        return { key: storageKey, prefs: nextPrefs }
      })
    },
    [storageKey]
  )

  const setColorTheme = useCallback(
    (colorTheme) => {
      if (!COLOR_THEMES[colorTheme]) return
      updatePreferences((prev) => ({ ...prev, colorTheme }))
    },
    [updatePreferences]
  )

  const setAmbientGlow = useCallback(
    (ambientGlow) => {
      if (!AMBIENT_GLOW_LEVELS[ambientGlow]) return
      updatePreferences((prev) => ({ ...prev, ambientGlow }))
    },
    [updatePreferences]
  )

  const setCardSurfaceStyle = useCallback(
    (cardSurfaceStyle) => {
      if (!CARD_SURFACE_STYLES[cardSurfaceStyle]) return
      updatePreferences((prev) => ({ ...prev, cardSurfaceStyle }))
    },
    [updatePreferences]
  )

  const setAutoRefreshSeconds = useCallback(
    (seconds) => {
      const val = Number(seconds)
      if (![0, 5, 15, 30].includes(val)) return
      updatePreferences((prev) => ({ ...prev, autoRefreshSeconds: val }))
    },
    [updatePreferences]
  )

  const setLatencyThresholdMs = useCallback(
    (ms) => {
      const val = Number(ms)
      if (Number.isNaN(val) || val < 100 || val > 2000) return
      updatePreferences((prev) => ({ ...prev, latencyThresholdMs: val }))
    },
    [updatePreferences]
  )

  const toggleGridBackground = useCallback(() => {
    updatePreferences((prev) => ({ ...prev, showGridBackground: !prev.showGridBackground }))
  }, [updatePreferences])

  const setSidebarDefaultCollapsed = useCallback(
    (sidebarDefaultCollapsed) => {
      updatePreferences((prev) => ({
        ...prev,
        sidebarDefaultCollapsed: Boolean(sidebarDefaultCollapsed),
      }))
    },
    [updatePreferences]
  )

  // No-op compatibility handlers so existing consumers stay stable without mutating layout structure
  const setWorkspaceMode = useCallback(() => {}, [])
  const setBackgroundSurface = useCallback(
    (key) => {
      if (COLOR_THEMES[key]) {
        updatePreferences((prev) => ({ ...prev, colorTheme: key }))
      }
    },
    [updatePreferences]
  )

  const resetPreferences = useCallback(() => {
    if (storageKey) {
      try {
        localStorage.removeItem(storageKey)
      } catch {
        // Ignore storage errors
      }
    }
    setPrefState({ key: storageKey, prefs: DEFAULT_UI_PREFERENCES })
  }, [storageKey])

  const openCustomizer = useCallback(() => setIsCustomizerOpen(true), [])
  const closeCustomizer = useCallback(() => setIsCustomizerOpen(false), [])
  const openCommandPalette = useCallback(() => setIsCommandPaletteOpen(true), [])
  const closeCommandPalette = useCallback(() => setIsCommandPaletteOpen(false), [])

  const value = useMemo(() => {
    const theme = COLOR_THEMES[preferences.colorTheme] || COLOR_THEMES.emerald_cyber
    const accent = ACCENT_THEMES[theme.accentThemeKey] || ACCENT_THEMES.emerald
    const surfaceDef =
      CARD_SURFACE_STYLES[preferences.cardSurfaceStyle] || CARD_SURFACE_STYLES.elevated
    const cardSurfaceClass = `${surfaceDef.surfaceClass} border transition hover:border-slate-600/80`
    const surface = { label: theme.label, canvas: theme.bgBase, surfaceClass: surfaceDef.surfaceClass }

    return {
      preferences,
      theme,
      accent,
      surface,
      isCompact: false,
      cardSurfaceClass,
      isCustomizerOpen,
      isCommandPaletteOpen,
      openCustomizer,
      closeCustomizer,
      openCommandPalette,
      closeCommandPalette,
      setColorTheme,
      setAmbientGlow,
      setCardSurfaceStyle,
      setAutoRefreshSeconds,
      setLatencyThresholdMs,
      toggleGridBackground,
      setSidebarDefaultCollapsed,
      setWorkspaceMode,
      setBackgroundSurface,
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
    setColorTheme,
    setAmbientGlow,
    setCardSurfaceStyle,
    setAutoRefreshSeconds,
    setLatencyThresholdMs,
    toggleGridBackground,
    setSidebarDefaultCollapsed,
    setWorkspaceMode,
    setBackgroundSurface,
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
