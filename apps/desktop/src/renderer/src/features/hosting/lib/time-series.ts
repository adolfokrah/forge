/** One line on a time series chart. */
export interface Series {
  name: string
  color: string
  values: number[]
  /** Filled area under the line (the main series). */
  area?: boolean
  /** A reference line, such as what a plan includes. */
  dashed?: boolean
}

/** A round step (1, 2 or 5 × 10ⁿ) so four gridlines land on whole numbers. */
export function niceStep(max: number): number {
  const raw = Math.max(1, max / 4)
  const p = Math.pow(10, Math.floor(Math.log10(raw)))
  for (const m of [1, 2, 5, 10]) if (m * p >= raw) return Math.max(1, m * p)
  return 10 * p
}
