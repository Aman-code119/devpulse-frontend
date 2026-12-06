import { Check, Eye, EyeOff, Grid, RotateCcw, Shield, SlidersHorizontal, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  ACCENT_THEMES,
  ADMIN_OVERVIEW_OPTIONS,
  AUTO_REFRESH_OPTIONS,
  DASHBOARD_STAT_CARDS,
  DASHBOARD_WIDGETS,
  FONT_SIZES,
  SURFACE_FINISHES,
  WORKSPACE_MODES,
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
  } = useUiPreferences()

  if (!isCustomizerOpen) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex justify-end">
      {/* Transparent click-outside layer (NO blur or dimming so changes preview live) */}
      <div
        aria-hidden="true"
        onClick={closeCustomizer}
        className="pointer-events-auto fixed inset-0 bg-transparent"
      />

      {/* Live-Preview Slide-over Panel */}
      <aside
        aria-label="Customize UI"
        className="dp-surface pointer-events-auto relative z-10 flex h-full w-full max-w-sm flex-col border-l shadow-2xl shadow-black/70"
      >
        <div className="dp-border flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2.5">
            {isAdmin ? (
              <Shield className="h-4 w-4 text-amber-400" />
            ) : (
              <SlidersHorizontal className="h-4 w-4 text-emerald-400" />
            )}
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-zinc-100">
                {isAdmin ? 'Command Center UI' : 'Developer Workspace'}
              </h2>
              <p className="text-xs text-zinc-400">Live preview · saved locally</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCustomizer}
            aria-label="Close UI customizer"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* 1. Workspace Preset Modes */}
          <section className="space-y-2.5">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Workspace Preset Mode
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500">
                1-click layout switch for telemetry density &amp; focus.
              </p>
            </div>
            <div className="space-y-1.5">
              {Object.entries(WORKSPACE_MODES).map(([key, mode]) => {
                const selected = preferences.workspaceMode === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setWorkspaceMode(key)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition ${
                      selected
                        ? accent.activeNav
                        : 'dp-border bg-zinc-950/40 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{mode.label}</span>
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                      {mode.description}
                    </p>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Admin-Only Overview Density Controls */}
          {isAdmin && (
            <section className="space-y-2.5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400/90">
                  Admin Overview Density
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Show or hide Command Center summary, insights, and trial sections.
                </p>
              </div>
              <div className="dp-border divide-y divide-zinc-800/80 rounded-xl border bg-zinc-950/50">
                {ADMIN_OVERVIEW_OPTIONS.map((option) => {
                  const visible = preferences.adminOverview?.[option.key] !== false
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => toggleAdminOverview(option.key)}
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs transition hover:bg-zinc-900/70"
                    >
                      <span className="font-medium text-zinc-200">{option.label}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          visible
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-zinc-800 text-zinc-500'
                        }`}
                      >
                        {visible ? (
                          <>
                            <Eye className="h-3 w-3" />
                            Visible
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" />
                            Hidden
                          </>
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          )}

          {/* 2. Metallic Surface & Depth Controls */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Surface &amp; Depth Finish
            </h3>
            <div className="grid grid-cols-1 gap-1.5">
              {Object.entries(SURFACE_FINISHES).map(([key, theme]) => {
                const selected = preferences.backgroundSurface === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setBackgroundSurface(key)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                      selected
                        ? accent.activeNav
                        : 'dp-border bg-zinc-950/40 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="h-4 w-4 rounded-full border border-white/20"
                        style={{ backgroundColor: theme.canvas }}
                      />
                      <span>{theme.label}</span>
                    </span>
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={toggleGridBackground}
              className="dp-border flex w-full items-center justify-between rounded-lg border bg-zinc-950/40 px-3 py-2 text-xs text-zinc-200 transition hover:bg-zinc-800/50"
            >
              <span className="flex items-center gap-2 font-medium">
                <Grid className="h-3.5 w-3.5 text-zinc-400" />
                Subtle Grid Background
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                  preferences.showGridBackground
                    ? `${accent.softBg} ${accent.text}`
                    : 'bg-zinc-800 text-zinc-500'
                }`}
              >
                {preferences.showGridBackground ? 'On' : 'Off'}
              </span>
            </button>
          </section>

          {/* 3. Live Telemetry Controls */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Live Telemetry Controls
            </h3>

            <div className="space-y-1.5">
              <div className="text-xs text-zinc-400">Polling Rate</div>
              <div className="dp-border grid grid-cols-4 gap-1 rounded-lg border bg-zinc-950/60 p-1">
                {AUTO_REFRESH_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setAutoRefreshSeconds(opt.value)}
                    className={`rounded-md px-2 py-1.5 text-xs font-medium transition ${
                      preferences.autoRefreshSeconds === opt.value
                        ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="dp-border space-y-2 rounded-xl border bg-zinc-950/40 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-300">Latency Warning Threshold</span>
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
              <div className="flex justify-between font-mono text-[10px] text-zinc-500">
                <span>100ms</span>
                <span>1000ms</span>
                <span>2000ms</span>
              </div>
            </div>
          </section>

          {/* Accent Color */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Accent Color
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(ACCENT_THEMES).map(([key, theme]) => {
                const selected = preferences.accentColor === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAccentColor(key)}
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
                      selected
                        ? theme.activeNav
                        : 'dp-border bg-zinc-950/40 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/50'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${theme.swatch}`} />
                      {theme.label}
                    </span>
                    {selected && <Check className="h-3 w-3" />}
                  </button>
                )
              })}
            </div>
          </section>

          {/* Density & Card Style */}
          <section className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                UI Density
              </h3>
              <div className="dp-border grid grid-cols-1 gap-1 rounded-lg border bg-zinc-950/60 p-1">
                {[
                  { id: 'comfortable', label: 'Comfortable' },
                  { id: 'compact', label: 'Compact' },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setDensity(option.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                      preferences.density === option.id
                        ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Card Style
              </h3>
              <div className="dp-border grid grid-cols-1 gap-1 rounded-lg border bg-zinc-950/60 p-1">
                {[
                  { id: 'flat', label: 'Flat Bordered' },
                  { id: 'glow', label: 'Elevated Glow' },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setCardStyle(option.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                      preferences.cardStyle === option.id
                        ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Font Size */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Font Size
            </h3>
            <div className="dp-border grid grid-cols-3 gap-1 rounded-lg border bg-zinc-950/60 p-1">
              {Object.entries(FONT_SIZES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFontSize(key)}
                  className={`rounded-md px-2 py-1.5 text-xs font-medium transition ${
                    preferences.fontSize === key
                      ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>

          {/* Modular Dashboard Widgets */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Modular Widgets
            </h3>
            <div className="dp-border divide-y divide-zinc-800/80 rounded-xl border bg-zinc-950/50">
              {DASHBOARD_WIDGETS.map((widget) => {
                const visible = preferences.visibleWidgets?.[widget.key] !== false
                return (
                  <button
                    key={widget.key}
                    type="button"
                    onClick={() => toggleWidget(widget.key)}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs transition hover:bg-zinc-900/70"
                  >
                    <span className="font-medium text-zinc-200">{widget.label}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        visible ? `${accent.softBg} ${accent.text}` : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      {visible ? (
                        <>
                          <Eye className="h-3 w-3" />
                          Visible
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3 w-3" />
                          Hidden
                        </>
                      )}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Sidebar Default State */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Sidebar Default State
            </h3>
            <div className="dp-border grid grid-cols-2 gap-2 rounded-lg border bg-zinc-950/60 p-1">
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
                      ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </section>

          {/* Dashboard Stat Cards Visibility (USER) */}
          {!isAdmin && (
            <section className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Dashboard Stat Cards
              </h3>
              <div className="dp-border divide-y divide-zinc-800/80 rounded-xl border bg-zinc-950/50">
                {DASHBOARD_STAT_CARDS.map((card) => {
                  const visible = Boolean(preferences.visibleStatCards[card.key])
                  return (
                    <button
                      key={card.key}
                      type="button"
                      onClick={() => toggleStatCard(card.key)}
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs transition hover:bg-zinc-900/70"
                    >
                      <span className="font-medium text-zinc-200">{card.label}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          visible ? `${accent.softBg} ${accent.text}` : 'bg-zinc-800 text-zinc-500'
                        }`}
                      >
                        {visible ? (
                          <>
                            <Eye className="h-3 w-3" />
                            Visible
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" />
                            Hidden
                          </>
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          )}
        </div>

        <div className="dp-border border-t px-5 py-3.5">
          <button
            type="button"
            onClick={resetPreferences}
            className="dp-border flex w-full items-center justify-center gap-2 rounded-lg border bg-zinc-950/60 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Defaults
          </button>
        </div>
      </aside>
    </div>
  )
}
