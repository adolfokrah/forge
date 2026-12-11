import { fmt } from '../lib/number-format'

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
