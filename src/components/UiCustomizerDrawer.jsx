import { Check, Grid, Palette, RotateCcw, Shield, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  AMBIENT_GLOW_LEVELS,
  AUTO_REFRESH_OPTIONS,
  CARD_SURFACE_STYLES,
  COLOR_THEMES,
  useUiPreferences,
} from '../context/UiPreferencesContext'

export default function UiCustomizerDrawer() {
  const { role } = useAuth()
  const isAdmin = role === 'ADMIN'
  const {
    preferences,
    accent,
    isCustomizerOpen,
    closeCustomizer,
    setColorTheme,
    setAmbientGlow,
    setCardSurfaceStyle,
    setAutoRefreshSeconds,
    setLatencyThresholdMs,
    toggleGridBackground,
    setSidebarDefaultCollapsed,
    resetPreferences,
  } = useUiPreferences()

  if (!isCustomizerOpen) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex justify-end">
      {/* Transparent click-outside layer (no blur/dimming so theme changes preview live) */}
      <div
        aria-hidden="true"
        onClick={closeCustomizer}
        className="pointer-events-auto fixed inset-0 bg-transparent"
      />

      <aside
        aria-label="Customize UI"
        className="dp-surface pointer-events-auto relative z-10 flex h-full w-full max-w-sm flex-col border-l shadow-2xl shadow-black/75"
      >
        <div className="dp-border flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2.5">
            {isAdmin ? (
              <Shield className="h-4 w-4 text-amber-400" />
            ) : (
              <SlidersHorizontal className={`h-4 w-4 ${accent.text}`} />
            )}
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-slate-100">
                Customize UI Theme
              </h2>
              <p className="text-xs text-slate-400">Live CSS variables · saved locally</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCustomizer}
            aria-label="Close UI customizer"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* 1. 5 Curated High-Clarity Color Themes */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-1.5">
              <Palette className="h-3.5 w-3.5 text-slate-400" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Color Theme
              </h3>
            </div>

            <div className="space-y-2">
              {Object.values(COLOR_THEMES).map((theme) => {
                const selected = preferences.colorTheme === theme.id
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setColorTheme(theme.id)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      selected
                        ? 'border-white/30 bg-slate-900/90 ring-1 ring-white/20 shadow-md'
                        : 'dp-border bg-slate-950/50 text-slate-200 hover:border-slate-600 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {/* Visual Swatch Chips */}
                        <div className="flex items-center -space-x-1">
                          <span
                            className="h-4 w-4 rounded-full border border-white/25"
                            style={{ backgroundColor: theme.bgBase }}
                          />
                          <span
                            className="h-4 w-4 rounded-full border border-white/25"
                            style={{ backgroundColor: theme.accent }}
                          />
                          <span
                            className="h-4 w-4 rounded-full border border-white/25"
                            style={{ backgroundColor: theme.accentSecondary }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-100">
                          {theme.label}
                        </span>
                      </div>
                      {selected && (
                        <Check className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} />
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">{theme.subtitle}</p>
                  </button>
                )
              })}
            </div>
          </section>

          {/* 2. Ambient Glow */}
          <section className="space-y-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-slate-400" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Ambient Glow
              </h3>
            </div>
            <div className="dp-border grid grid-cols-3 gap-1 rounded-lg border bg-slate-950/70 p-1">
              {Object.values(AMBIENT_GLOW_LEVELS).map((item) => {
                const selected = preferences.ambientGlow === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAmbientGlow(item.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                      selected
                        ? 'bg-slate-800 text-slate-100 shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </section>

          {/* 3. Card Surface Style */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Card Surface Style
            </h3>
            <div className="dp-border grid grid-cols-3 gap-1 rounded-lg border bg-slate-950/70 p-1">
              {Object.values(CARD_SURFACE_STYLES).map((item) => {
                const selected = preferences.cardSurfaceStyle === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCardSurfaceStyle(item.id)}
                    className={`rounded-md px-2 py-1.5 text-[11px] font-medium transition ${
                      selected
                        ? 'bg-slate-800 text-slate-100 shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={toggleGridBackground}
              className="dp-border flex w-full items-center justify-between rounded-lg border bg-slate-950/50 px-3 py-2 text-xs text-slate-200 transition hover:bg-slate-900/70"
            >
              <span className="flex items-center gap-2 font-medium">
                <Grid className="h-3.5 w-3.5 text-slate-400" />
                Subtle Grid Background
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                  preferences.showGridBackground
                    ? `${accent.softBg} ${accent.text}`
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {preferences.showGridBackground ? 'On' : 'Off'}
              </span>
            </button>
          </section>

          {/* 4. Live Telemetry Controls */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Live Telemetry Controls
            </h3>

            <div className="space-y-1.5">
              <div className="text-xs text-slate-400">Polling Rate</div>
              <div className="dp-border grid grid-cols-4 gap-1 rounded-lg border bg-slate-950/70 p-1">
                {AUTO_REFRESH_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setAutoRefreshSeconds(opt.value)}
                    className={`rounded-md px-2 py-1.5 text-xs font-medium transition ${
                      preferences.autoRefreshSeconds === opt.value
                        ? 'bg-slate-800 text-slate-100 shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dp-border space-y-2 rounded-xl border bg-slate-950/50 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Latency Warning Threshold</span>
                <span className="font-mono font-semibold text-amber-400">
                  {preferences.latencyThresholdMs} ms
                </span>
              </div>
              <input
                type="range"
                min={100}
                max={2000}
                step={50}
                value={preferences.latencyThresholdMs}
                onChange={(e) => setLatencyThresholdMs(e.target.value)}
                aria-label="Latency Warning Threshold"
                className="w-full accent-amber-400"
              />
              <div className="flex justify-between font-mono text-[10px] text-slate-500">
                <span>100ms</span>
                <span>1000ms</span>
                <span>2000ms</span>
              </div>
            </div>
          </section>

          {/* 5. Sidebar Default State */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Sidebar Default State
            </h3>
            <div className="dp-border grid grid-cols-2 gap-2 rounded-lg border bg-slate-950/70 p-1">
              {[
                { collapsed: false, label: 'Expanded' },
                { collapsed: true, label: 'Collapsed' },
              ].map((option) => (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => setSidebarDefaultCollapsed(option.collapsed)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    preferences.sidebarDefaultCollapsed === option.collapsed
                      ? 'bg-slate-800 text-slate-100 shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="dp-border border-t px-5 py-3.5">
          <button
            type="button"
            onClick={resetPreferences}
            className="dp-border flex w-full items-center justify-center gap-2 rounded-lg border bg-slate-950/70 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Default
          </button>
        </div>
      </aside>
    </div>
  )
}
