import { Area, AreaChart, ReferenceLine, XAxis, YAxis } from 'recharts'
import type { BillingUsage } from '@shared/models'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@renderer/components/ui/chart'
import { ITEMS, short } from '../../lib/usage-format'
import { useUsageChart } from '../../hooks/useUsageChart'
import { UsageLegend } from './UsageLegend'

/** The month's running total of one kind of usage, against what the plan includes (dashed). */
export function UsageChart({
  usage,
  item
}: {
  usage: BillingUsage
  item: (typeof ITEMS)[number]
}): React.JSX.Element {
  const { days, included, hidden, ticks, config } = useUsageChart(usage, item)
  return (
    <div className="rounded-[12px] border border-line bg-ink-2 p-[14px]">
      <h4 className="mb-3 text-[12.5px] leading-[1.6] font-medium text-paper">
        {item.label}
        <span className="font-normal text-text-faint"> · running total this month</span>
      </h4>
      <ChartContainer config={config} className="aspect-auto h-[140px] w-full">
        <AreaChart data={days} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <XAxis dataKey="label" hide />
          <YAxis hide domain={[0, hidden ? 'auto' : Math.max(included, 1) * 1.05]} />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent formatter={(v) => `${short(Number(v))}${item.unit}`} />}
          />
          {!hidden && (
            <ReferenceLine
              y={included}
              stroke="var(--text-muted)"
              strokeWidth={1.2}
              strokeDasharray="5 4"
            />
          )}
          <Area
            dataKey="total"
            type="monotone"
            stroke="var(--color-total)"
            strokeWidth={2}
            fill="var(--color-total)"
            fillOpacity={0.16}
            isAnimationActive={false}
          />
        </AreaChart>
      </ChartContainer>
      <div className="mt-[6px] flex justify-between border-t border-line pt-[6px] text-[10.5px] text-text-faint">
        {ticks.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <UsageLegend unit={item.unit} included={included} hidden={hidden} />
    </div>
  )
}
