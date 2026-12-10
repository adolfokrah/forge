import { useMemo, useState } from 'react'
import { fmt, useWidth } from './format'
import { cn } from '@renderer/lib/cn'

/** A dashboard widget: title, optional subtitle and actions, content. */
export function Widget({
  title,
  sub,
  actions,
  className,
  children
}: {
  title: string
  sub?: string
  /** Controls at the right of the header (e.g. a toggle). */
  actions?: React.ReactNode
  className?: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <section className={cn('dd-widget', className)}>
      <header>
        <h3>{title}</h3>
        {sub && <span className="dd-sub">{sub}</span>}
        {actions && <div className="dd-actions">{actions}</div>}
      </header>
      <div className="dd-body">{children}</div>
    </section>
  )
}

/** A round step (1, 2 or 5 × 10ⁿ) so four gridlines land on whole numbers. */
function niceStep(max: number): number {
  const raw = Math.max(1, max / 4)
  const p = Math.pow(10, Math.floor(Math.log10(raw)))
  for (const m of [1, 2, 5, 10]) if (m * p >= raw) return Math.max(1, m * p)
  return 10 * p
}

export interface Series {
  name: string
  color: string
  values: number[]
  /** Filled area under the line (the main series). */
  area?: boolean
  /** A reference line, such as what a plan includes. */
  dashed?: boolean
}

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
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const m = { top: 10, right: 12, bottom: 24, left: 40 }
  const w = Math.max(0, width - m.left - m.right)
  const h = height - m.top - m.bottom
  const n = labels.length
  const step = niceStep(Math.max(1, ...series.flatMap((s) => s.values)))
  const max = step * 4
  const x = (i: number): number => (n <= 1 ? w / 2 : (i / (n - 1)) * w)
  const y = (v: number): number => h - (v / max) * h
  const ticks = [0, 1, 2, 3, 4].map((t) => t * step)
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 70))))

  const paths = useMemo(
    () =>
      series.map((s) => {
        const pts = s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`)
        return {
          line: `M${pts.join('L')}`,
          area: `M${x(0)},${h}L${pts.join('L')}L${x(n - 1)},${h}Z`
        }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, w, h, max, n]
  )

  return (
    <div ref={ref} className="dd-ts" style={{ height }}>
      {width > 0 && (
        <svg
          width={width}
          height={height}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            const px = e.clientX - r.left - m.left
            setHover(Math.max(0, Math.min(n - 1, Math.round((px / Math.max(1, w)) * (n - 1)))))
          }}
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

/** Ranked list with proportional bars, like Datadog's top lists. */
export function TopList({
  rows,
  empty,
  label = (k: string) => k
}: {
  rows: { key: string; visits: number }[]
  empty: string
  label?: (key: string) => React.ReactNode
}): React.JSX.Element {
  const max = Math.max(1, ...rows.map((r) => r.visits))
  const total = rows.reduce((n, r) => n + r.visits, 0)
  if (!rows.length) return <p className="dd-empty">{empty}</p>
  return (
    <ol className="dd-top">
      {rows.map((r) => (
        <li
          key={r.key}
          title={`${r.visits} (${Math.round((r.visits / Math.max(1, total)) * 100)}%)`}
        >
          <span className="dd-top-bar" style={{ width: `${(r.visits / max) * 100}%` }} />
          <span className="dd-top-label">{label(r.key)}</span>
          <span className="dd-top-value">{fmt(r.visits)}</span>
        </li>
      ))}
    </ol>
  )
}
