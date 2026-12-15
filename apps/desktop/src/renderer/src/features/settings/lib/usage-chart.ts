import type { BillingUsage } from '@shared/models'

/** One day on a usage chart: its label and the running total so far. */
export interface ChartDay {
  label: string
  total: number
}

/** The month's running total of one kind of usage, a point per day. */
export function runningTotal(daily: BillingUsage['daily'], key: 'requests' | 'cpuMs'): ChartDay[] {
  let total = 0
  return daily.map((d) => {
    total += d[key]
    return {
      label: new Date(`${d.date}T00:00:00Z`).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC'
      }),
      total
    }
  })
}

/**
 * Whether what the plan includes is far above the month's use, so drawing it would flatten
 * the line: the legend says so instead.
 */
export const offChart = (days: ChartDay[], included: number): boolean =>
  included > Math.max(1, ...days.map((d) => d.total)) * 2

/** The days labelled under a chart: the first, then every week. */
export const axisTicks = (days: ChartDay[]): string[] =>
  days.filter((_, i) => i % 7 === 0).map((d) => d.label)
