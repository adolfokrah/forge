import { useMemo, useState } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { fmt, useWidth } from './format'
import { shapes, toNumeric } from './geo'

/**
 * Where visitors come from: each country shaded by its unique visitors, one colour from
 * light to dark (square-root scale so a few big countries don't wash out the rest).
 */
export function WorldMap({
  rows,
  cities = [],
  mode = 'countries'
}: {
  /** `visits` here is the number of unique visitors. */
  rows: { key: string; visits: number }[]
  cities?: { key: string; visits: number; country: string; lat: number; lon: number }[]
  mode?: 'countries' | 'cities'
}): React.JSX.Element {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<{ x: number; y: number; name: string; visits: number } | null>(
    null
  )
  const height = Math.max(180, Math.round(width * 0.48))

  const byNumeric = useMemo(() => {
    const m = new Map<string, number>()
    for (const r of rows) {
      const num = toNumeric(r.key)
      if (num) m.set(num, (m.get(num) ?? 0) + r.visits)
    }
    return m
  }, [rows])
  const max = Math.max(1, ...byNumeric.values())

  const projection = useMemo(
    () =>
      geoNaturalEarth1().fitSize([width, height], { type: 'FeatureCollection', features: shapes }),
    [width, height]
  )
  const path = useMemo(() => geoPath(projection), [projection])
  const cityMax = Math.max(1, ...cities.map((c) => c.visits))

  // 15% to 100% of the brand colour; countries without visits stay neutral.
  const shade = (v: number): string =>
    `color-mix(in oklab, var(--map-high) ${Math.round(15 + 85 * Math.sqrt(v / max))}%, var(--map-low))`

  return (
    <div ref={ref} className="dd-map" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label="Visitors by country">
          {shapes.map((f) => {
            const v = mode === 'countries' ? (byNumeric.get(String(f.id)) ?? 0) : 0
            return (
              <path
                key={String(f.id ?? f.properties.name)}
                d={path(f) ?? ''}
                className={v ? 'dd-country has' : 'dd-country'}
                style={v ? { fill: shade(v) } : undefined}
                onMouseMove={(e) => {
                  const r = e.currentTarget.ownerSVGElement!.getBoundingClientRect()
                  setHover({
                    x: e.clientX - r.left,
                    y: e.clientY - r.top,
                    name: f.properties.name,
                    visits: v
                  })
                }}
                onMouseLeave={() => setHover(null)}
              />
            )
          })}
          {mode === 'cities' &&
            // Biggest first, so smaller nearby cities sit on top and stay hoverable.
            [...cities]
              .sort((a, b) => b.visits - a.visits)
              .map((c) => {
                const p = projection([c.lon, c.lat])
                if (!p || (!c.lat && !c.lon)) return null
                return (
                  <circle
                    key={`${c.key}-${c.country}`}
                    className="dd-city"
                    cx={p[0]}
                    cy={p[1]}
                    r={3 + 11 * Math.sqrt(c.visits / cityMax)}
                    onMouseMove={(e) => {
                      const r = e.currentTarget.ownerSVGElement!.getBoundingClientRect()
                      setHover({
                        x: e.clientX - r.left,
                        y: e.clientY - r.top,
                        name: c.key,
                        visits: c.visits
                      })
                    }}
                    onMouseLeave={() => setHover(null)}
                  />
                )
              })}
        </svg>
      )}
      {hover && (
        <div
          className="dd-tip"
          style={{ left: Math.min(width - 170, hover.x + 12), top: Math.max(0, hover.y - 10) }}
        >
          <div className="dd-tip-title">{hover.name}</div>
          <div className="dd-tip-row">
            <span className="dd-swatch" style={{ background: 'var(--map-high)' }} />
            <span>Visitors</span>
            <b>{fmt(hover.visits)}</b>
          </div>
        </div>
      )}
      <div className="dd-legend" aria-hidden hidden={mode === 'cities'}>
        <span>0</span>
        <span className="dd-legend-ramp" />
        <span>{fmt(max)}</span>
      </div>
    </div>
  )
}
