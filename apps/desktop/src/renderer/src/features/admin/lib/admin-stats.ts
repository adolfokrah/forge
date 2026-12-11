import type { CountRow } from '@shared/models'

/** The time ranges the stats can show. */
export const RANGES = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' }
]

/** A count with thousands separators, or a dash when unknown. */
export const num = (n: number | null | undefined): string =>
  n === null || n === undefined ? '—' : n.toLocaleString()

/** Cents as money in the given currency, or a dash when unknown. */
export const money = (cents: number | undefined, currency = 'usd'): string =>
  cents === undefined
    ? '—'
    : (cents / 100).toLocaleString(undefined, {
        style: 'currency',
        currency: currency.toUpperCase()
      })

/** Day-by-day labels and values for the last `days` days (UTC), zero where nothing came in. */
export function perDay(
  days: number,
  rows: { key: string; count: number }[]
): { labels: string[]; values: number[] } {
  const byDay = new Map<string, number>()
  for (const r of rows) {
    const day = r.key.slice(0, 10)
    byDay.set(day, (byDay.get(day) ?? 0) + r.count)
  }
  const labels: string[] = []
  const values: number[] = []
  const today = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i)
    )
    const key = d.toISOString().slice(0, 10)
    labels.push(
      d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })
    )
    values.push(byDay.get(key) ?? 0)
  }
  return { labels, values }
}

/** The total of per-day rows (keys "YYYY-MM-DD…") for the last `days` days. */
export function lastDays(rows: CountRow[], days: number): number {
  return perDay(days, rows).values.reduce((n, v) => n + v, 0)
}

/** Count rows as a top list's rows, skipping empty keys. */
export const top = (rows: CountRow[] | null | undefined): { key: string; visits: number }[] =>
  (rows ?? []).filter((r) => r.key).map((r) => ({ key: r.key, visits: r.count }))

/** Download rows of one kind (website installs, or updates), biggest first. */
export const ofKind = (
  rows: (CountRow & { kind: string })[] | null | undefined,
  kind: 'install' | 'update'
): CountRow[] =>
  (rows ?? [])
    .filter((r) => r.kind === kind)
    .map(({ key, count }) => ({ key, count }))
    .sort((a, b) => b.count - a.count)
