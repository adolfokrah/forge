import { fmt } from '../lib/number-format'
import { shapes } from '../lib/geo'
import { useWorldMap } from '../hooks/useWorldMap'
import type { MapCity } from '../types'

/**
 * Where visitors come from: each country shaded by its unique visitors, one colour from
 * light to strong (square-root scale so a few big countries don't wash out the rest), or
 * a dot per city sized by its visitors.
 */
export function WorldMap({
  rows,
  cities = [],
  mode = 'countries'
}: {
  /** `visits` here is the number of unique visitors. */
  rows: { key: string; visits: number }[]
  cities?: MapCity[]
  mode?: 'countries' | 'cities'
}): React.JSX.Element {
  const { ref, ...m } = useWorldMap(rows, cities)

  return (
    <div ref={ref} className="relative w-full" style={{ height: m.height }}>
      {m.width > 0 && (
        <svg width={m.width} height={m.height} role="img" aria-label="Visitors by country">
          {shapes.map((f) => {
            const v = mode === 'countries' ? (m.byNumeric.get(String(f.id)) ?? 0) : 0
            return (
              <path
                key={String(f.id ?? f.properties.name)}
                d={m.path(f) ?? ''}
                className="fill-ink-3 stroke-ink-2 stroke-[0.5] hover:brightness-125"
                style={v ? { fill: m.shade(v) } : undefined}
                onMouseMove={(e) => m.hoverAt(e, f.properties.name, v)}
                onMouseLeave={() => m.setHover(null)}
              />
            )
          })}
          {mode === 'cities' &&
            // Biggest first, so smaller nearby cities sit on top and stay hoverable.
            [...cities]
              .sort((a, b) => b.visits - a.visits)
              .map((c) => {
                const p = m.projection([c.lon, c.lat])
                if (!p || (!c.lat && !c.lon)) return null
                return (
                  <circle
                    key={`${c.key}-${c.country}`}
                    cx={p[0]}
                    cy={p[1]}
                    r={m.radius(c.visits)}
                    className="fill-brand/45 stroke-brand stroke-[1.5]"
                    onMouseMove={(e) => m.hoverAt(e, c.key, c.visits)}
                    onMouseLeave={() => m.setHover(null)}
                  />
                )
              })}
        </svg>
      )}
      {m.hover && (
        <div
          className="pointer-events-none absolute z-10 grid min-w-[150px] gap-1 rounded-[8px] border border-line bg-ink px-[10px] py-[7px] text-[12.5px] shadow-[0_12px_30px_-12px_var(--shade)]"
          style={{
            left: Math.min(m.width - 160, m.hover.x + 12),
            top: Math.max(0, m.hover.y - 10)
          }}
        >
          <b className="font-medium">{m.hover.name}</b>
          <span className="flex items-center gap-2 text-text-muted">
            <i className="size-2 rounded-[2px] bg-brand" />
            Visitors
            <b className="ml-auto font-medium text-paper tabular-nums">{fmt(m.hover.visits)}</b>
          </span>
        </div>
      )}
      {mode === 'countries' && (
        <div
          aria-hidden
          className="absolute bottom-1 left-1 flex items-center gap-2 text-[11.5px] text-text-faint tabular-nums"
        >
          <span>0</span>
          <span className="flex h-[6px] w-[90px] gap-px overflow-hidden rounded-full">
            <i className="flex-1 bg-[color-mix(in_oklab,var(--brand)_15%,var(--ink-3))]" />
            <i className="flex-1 bg-[color-mix(in_oklab,var(--brand)_35%,var(--ink-3))]" />
            <i className="flex-1 bg-[color-mix(in_oklab,var(--brand)_55%,var(--ink-3))]" />
            <i className="flex-1 bg-[color-mix(in_oklab,var(--brand)_78%,var(--ink-3))]" />
            <i className="flex-1 bg-brand" />
          </span>
          <span>{fmt(m.max)}</span>
        </div>
      )}
    </div>
  )
}
