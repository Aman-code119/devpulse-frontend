export default function DevPulseLogo({ size = 'md', showText = true }) {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  }

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-2xl',
  }

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`relative flex shrink-0 items-center justify-center rounded-xl border border-zinc-700/80 bg-gradient-to-b from-zinc-800/90 to-[#0d0f12] shadow-lg ${iconSizes[size] || iconSizes.md}`}
        style={{
          boxShadow: '0 0 20px -5px rgba(16, 185, 129, 0.45)',
        }}
      >
        <svg
          viewBox="0 0 44 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-[84%] w-[84%]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="dp-brace-metal" x1="0" y1="6" x2="0" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E4E4E7" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#52525B" />
            </linearGradient>
            <linearGradient id="dp-pulse-green" x1="10" y1="30" x2="34" y2="11" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="55%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#6EE7B7" />
            </linearGradient>
            <filter id="dp-green-glow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="1.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Left Curly Brace { */}
          <path
            d="M12.5 9.5C10.2 9.5 9.2 10.8 9.2 13V18.2C9.2 20 8.2 21.3 6.5 22C8.2 22.7 9.2 24 9.2 25.8V31C9.2 33.2 10.2 34.5 12.5 34.5"
            stroke="url(#dp-brace-metal)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Right Curly Brace } */}
          <path
            d="M31.5 9.5C33.8 9.5 34.8 10.8 34.8 13V18.2C34.8 20 35.8 21.3 37.5 22C35.8 22.7 34.8 24 34.8 25.8V31C34.8 33.2 33.8 34.5 31.5 34.5"
            stroke="url(#dp-brace-metal)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Energetic Glowing Green Pulse Rising into Upward Trend Line */}
          <path
            d="M11 25.5H14.5L16.8 19.2L19.4 29.8L22.6 15.2L25.1 23.5L27.4 18.8L32.8 12.5"
            stroke="url(#dp-pulse-green)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#dp-green-glow)"
          />
          <path
            d="M29.4 12.2H33.1V15.9"
            stroke="#6EE7B7"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#dp-green-glow)"
          />
        </svg>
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
