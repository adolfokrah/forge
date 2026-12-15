import { fmt } from './number-format'

/** One row of a top list: its label, the number shown, its bar's width (0–100), its share. */
export interface BarRow {
  key: string
  label: string
  value: string
  width: number
  /** Its count and share of the whole, on hover ("402 · 16%"). */
  title: string
}

/** "402 · 16%": a count and its share of the whole. */
const shareTitle = (visits: number, total: number): string =>
  `${fmt(visits)} · ${total ? Math.round((visits / total) * 100) : 0}%`

/** A ranked list: counts, each bar against the biggest. */
export function countRows(
  rows: { key: string; visits: number }[],
  limit: number,
  label: (key: string) => string = (k) => k
): BarRow[] {
  const max = Math.max(1, ...rows.map((r) => r.visits))
  const total = rows.reduce((n, r) => n + r.visits, 0)
  return rows.slice(0, limit).map((r) => ({
    key: r.key,
    label: label(r.key),
    value: fmt(r.visits),
    width: Math.round((r.visits / max) * 100),
    title: shareTitle(r.visits, total)
  }))
}

/** A share list (devices): each row's percent of the whole, the bar as wide as its share. */
export function shareRows(
  rows: { key: string; visits: number }[],
  limit: number,
  label: (key: string) => string = (k) => k
): BarRow[] {
  const total = rows.reduce((n, r) => n + r.visits, 0)
  return rows.slice(0, limit).map((r) => {
    const pct = total ? Math.round((r.visits / total) * 100) : 0
    return {
      key: r.key,
      label: label(r.key),
      value: `${pct}%`,
      width: pct,
      title: shareTitle(r.visits, total)
    }
  })
}
