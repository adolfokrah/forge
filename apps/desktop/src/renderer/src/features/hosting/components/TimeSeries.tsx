import { fmt } from '../lib/number-format'
import type { Series } from '../lib/time-series'
import { useTimeSeries } from '../hooks/useTimeSeries'

/** Time series with gridlines, a hover crosshair and a tooltip listing every series. */
export function TimeSeries({
  labels,
  series,
  height = 200
}: {
  labels: string[]
  series: Series[]
  height?: number
}): React.JSX.Element {
  const { ref, width, hover, setHover, m, w, h, n, x, y, ticks, every, paths, trackHover } =
    useTimeSeries(labels, series, height)

  return (
    <div ref={ref} className="dd-ts" style={{ height }}>
      {width > 0 && (
        <svg
          width={width}
          height={height}
          onMouseMove={trackHover}
          onMouseLeave={() => setHover(null)}
          role="img"
          aria-label={series
            .map((s) => `${s.name}: ${s.values.reduce((a, b) => a + b, 0)} total`)
            .join(', ')}
        >
          <defs>
            {series.map((s, i) => (
              <linearGradient key={i} id={`dd-fill-${i}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.28} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <g transform={`translate(${m.left},${m.top})`}>
            {ticks.map((t) => (
              <g key={t}>
                <line className="dd-grid" x1={0} x2={w} y1={y(t)} y2={y(t)} />
                <text className="dd-axis" x={-8} y={y(t)} dy="0.32em" textAnchor="end">
                  {fmt(t)}
                </text>
              </g>
            ))}
            {labels.map((l, i) =>
              // Every few days, and the last day (never crowding the one before it).
              (i % every === 0 && n - 1 - i >= every) || i === n - 1 ? (
                <text
                  key={i}
                  className="dd-axis"
                  x={x(i)}
                  y={h + 16}
                  textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}
                >
                  {l}
                </text>
              ) : null
            )}
            {series.map((s, i) => (
              <g key={s.name}>
                {s.area && <path d={paths[i].area} fill={`url(#dd-fill-${i})`} />}
                <path
                  d={paths[i].line}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.dashed ? 1.5 : 2}
                  strokeDasharray={s.dashed ? '5 4' : undefined}
                  strokeLinejoin="round"
                />
              </g>
            ))}
            {hover !== null && (
              <g>
                <line className="dd-cross" x1={x(hover)} x2={x(hover)} y1={0} y2={h} />
                {series.map((s) => (
                  <circle
                    key={s.name}
                    cx={x(hover)}
                    cy={y(s.values[hover] ?? 0)}
                    r={4}
                    fill={s.color}
                    stroke="var(--sideBar-bg)"
                    strokeWidth={2}
                  />
                ))}
              </g>
            )}
          </g>
        </svg>
      )}
      {hover !== null && width > 0 && (
        <div
          className="dd-tip"
          style={{
            left: Math.min(width - 170, Math.max(0, m.left + x(hover) + 12)),
            top: m.top
          }}
        >
          <div className="dd-tip-title">{labels[hover]}</div>
          {series.map((s) => (
            <div key={s.name} className="dd-tip-row">
              <span className="dd-swatch" style={{ background: s.color }} />
              <span>{s.name}</span>
              <b>{fmt(s.values[hover] ?? 0)}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
