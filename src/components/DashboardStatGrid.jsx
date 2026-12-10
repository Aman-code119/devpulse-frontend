export default function DashboardStatGrid({
  cards,
  loading = false,
  cardSurfaceClass = 'dp-surface border',
  gridClass = 'grid grid-cols-2 lg:grid-cols-4 gap-3.5',
}) {
  return (
    <div className={gridClass}>
      {cards.map((card) => {
        const Icon = card.icon
        const displayValue =
          loading && card.value === null
            ? '...'
            : card.value !== undefined && card.value !== null
              ? String(card.value)
              : '0'

        return (
          <div
            key={card.key}
            className={`${cardSurfaceClass} rounded-xl border p-3.5 transition-all duration-200 hover:-translate-y-0.5 ${card.cardBorder} ${card.hoverGlow}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-slate-300">{card.label}</span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${card.iconBox}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div className={`mt-1.5 font-mono text-2xl font-bold tracking-tight ${card.color}`}>
              {displayValue}
            </div>
          </div>
        )
      })}
    </div>
  )
}
