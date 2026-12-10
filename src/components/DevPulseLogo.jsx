export default function DevPulseLogo({ size = 'md', showText = true }) {
  const iconSizes = {
    sm: 'w-10 h-10 p-0.5 rounded-xl',
    md: 'w-10 h-10 p-0.5 rounded-xl',
    lg: 'w-12 h-12 p-0.5 rounded-xl',
    xl: 'w-20 h-20 p-0.5 rounded-2xl shadow-[0_0_28px_rgba(16,185,129,0.3)] mx-auto',
  }

  const textSizes = {
    sm: 'text-lg font-bold',
    md: 'text-lg font-bold',
    lg: 'text-2xl font-bold',
    xl: 'text-3xl sm:text-4xl font-bold',
  }

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden border border-emerald-500/35 bg-[#05080D] ${iconSizes[size] || iconSizes.md}`}
      >
        <img
          src="/logo.jpg"
          alt="DevPulse Logo"
          className="h-full w-full scale-105 object-contain object-center select-none"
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
