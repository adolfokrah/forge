/** One number tile at the top of the admin stats. */
export interface Kpi {
  label: string
  value: string
  sub?: string
  title?: string
}

/** Day-by-day labels and values for one line of a chart. */
export interface DailySeries {
  labels: string[]
  values: number[]
}
