export default function DevPulseLogo({ size = 'md', showText = true }) {
  const iconSizes = {
    sm: 'h-9 w-9 rounded-xl',
    md: 'h-10 w-10 rounded-xl',
    lg: 'h-12 w-12 rounded-xl',
    xl: 'h-20 w-20 rounded-2xl',
  }

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
    xl: 'text-3xl sm:text-4xl',
  }

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`relative shrink-0 overflow-hidden rounded-xl border border-emerald-500/30 bg-[#05080b] ${iconSizes[size] || iconSizes.md}`}
        style={{
          boxShadow:
            size === 'xl'
              ? '0 0 38px -6px rgba(16, 185, 129, 0.6), inset 0 1px 0 rgba(255,255,255,0.1)'
              : '0 0 18px -5px rgba(16, 185, 129, 0.45)',
        }}
      >
        <img
          src="/logo.jpg"
          alt="DevPulse Logo"
          className="h-full w-full scale-150 object-cover object-center brightness-110 contrast-110"
        />
      </div>

      {showText && (
        <span
          className={`font-semibold tracking-tight text-zinc-100 ${textSizes[size] || textSizes.md}`}
        >
          Dev<span className="text-emerald-400">Pulse</span>
        </span>
      )}
    </div>
  )
}
