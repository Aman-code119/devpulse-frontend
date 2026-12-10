export default function DevPulseLogo({ size = 'md', showText = true }) {
  const iconSizes = {
    sm: 'w-9 h-9 p-0.5 rounded-xl border-emerald-500/35',
    md: 'w-10 h-10 p-0.5 rounded-xl border-emerald-500/35',
    lg: 'w-14 h-14 p-1 rounded-2xl border-emerald-500/40',
    xl: 'w-28 h-28 sm:w-32 sm:h-32 p-1 rounded-3xl border-emerald-400/50 shadow-[0_0_40px_rgba(16,185,129,0.38)] mx-auto',
  }

  const textSizes = {
    sm: 'text-base sm:text-lg font-bold',
    md: 'text-lg font-bold',
    lg: 'text-2xl font-bold',
    xl: 'text-3xl sm:text-4xl font-bold',
  }

  return (
    <div className={`inline-flex items-center justify-center ${showText ? 'gap-2.5' : ''}`}>
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden border bg-[#05080D] ${iconSizes[size] || iconSizes.md}`}
      >
        <img
          src="/logo.jpg"
          alt="DevPulse Logo"
          className="h-full w-full object-contain object-center select-none"
        />
      </div>

      {showText && (
        <span
          className={`tracking-tight text-[#F8FAFC] ${textSizes[size] || textSizes.md}`}
        >
          Dev<span style={{ color: 'var(--dp-accent, #10B981)' }}>Pulse</span>
        </span>
      )}
    </div>
  )
}
