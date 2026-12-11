import { fmt } from '../lib/number-format'
import { shapes } from '../lib/geo'
import { useWorldMap } from '../hooks/useWorldMap'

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
  const {
    ref,
    width,
    height,
    hover,
    setHover,
    byNumeric,
    max,
    projection,
    path,
    cityMax,
    shade,
    hoverAt
  } = useWorldMap(rows, cities)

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
                onMouseMove={(e) => hoverAt(e, f.properties.name, v)}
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
                    onMouseMove={(e) => hoverAt(e, c.key, c.visits)}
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
