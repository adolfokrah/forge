// Formatting for the Usage page.

/** Cents as US dollars, always with cents ("$2.00"). */
export const money = (cents: number): string =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(cents / 100)

/** A rounded whole number with separators ("2,400"). */
export const num = (n: number): string => new Intl.NumberFormat().format(Math.round(n))

/** 2,400,000 → "2.4M"; small numbers stay whole. */
export const short = (n: number): string =>
  new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(n)

/** A day of the billing month, like "15 Jan". */
export const day = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

/** The price of usage above the plan, per extra million. */
export const perMillion = (cents: number): string => `${money(cents)} per extra million`

/** The same, short, for a table: "$0.30 / million". */
export const perMillionShort = (cents: number): string => `${money(cents)} / million`

/** The billed kinds of usage, in the order they're shown. */
export const ITEMS: { key: 'requests' | 'cpuMs'; label: string; unit: string }[] = [
  { key: 'requests', label: 'Server requests', unit: '' },
  { key: 'cpuMs', label: 'Server time', unit: ' ms' }
]
