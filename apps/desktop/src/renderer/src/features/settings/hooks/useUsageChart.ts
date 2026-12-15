import { useMemo } from 'react'
import type { BillingUsage } from '@shared/models'
import type { ChartConfig } from '@renderer/components/ui/chart'
import type { ITEMS } from '../lib/usage-format'
import { axisTicks, offChart, runningTotal, type ChartDay } from '../lib/usage-chart'

/** A usage chart's points, its allowance (and whether it's drawn) and its day labels. */
export function useUsageChart(
  usage: BillingUsage,
  item: (typeof ITEMS)[number]
): {
  days: ChartDay[]
  included: number
  hidden: boolean
  ticks: string[]
  config: ChartConfig
} {
  const days = useMemo(() => runningTotal(usage.daily, item.key), [usage.daily, item.key])
  const included = usage.allowance[item.key]
  const config = useMemo(
    () => ({ total: { label: `Used${item.unit}`, color: 'var(--brand)' } }),
    [item.unit]
  )
  return { days, included, hidden: offChart(days, included), ticks: axisTicks(days), config }
}
