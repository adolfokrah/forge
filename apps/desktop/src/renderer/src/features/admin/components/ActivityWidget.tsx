import { Area, ComposedChart, Line, XAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@renderer/components/ui/chart'
import { AnalyticsPanel } from '@renderer/features/hosting/components/AnalyticsPanel'
import { ACTIVITY_CHART, type ActivityPoint } from '../lib/admin-stats'

/** The main chart: active installs, downloads and update checks per day. */
export function ActivityWidget({ points }: { points: ActivityPoint[] }): React.JSX.Element {
  return (
    <AnalyticsPanel
      title="Downloads and active installs, per day"
      aside={
        <span className="flex items-center gap-[6px] text-[12px] font-normal text-text-muted">
          <i className="h-[2px] w-[10px] bg-chart-1" />
          Active installs
          <i className="ml-2 h-[2px] w-[10px] bg-chart-2" />
          Downloads
          <i className="ml-2 h-[2px] w-[10px] bg-chart-3" />
          Update checks
        </span>
      }
    >
      <ChartContainer config={ACTIVITY_CHART} className="aspect-auto h-[200px] w-full">
        <ComposedChart data={points} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            minTickGap={24}
            tick={{ fontSize: 11 }}
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent labelKey="label" />} />
          <Area
            dataKey="active"
            type="linear"
            stroke="var(--color-active)"
            strokeWidth={2}
            fill="var(--color-active)"
            fillOpacity={0.15}
            isAnimationActive={false}
          />
          <Line
            dataKey="downloads"
            type="linear"
            stroke="var(--color-downloads)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            dataKey="checks"
            type="linear"
            stroke="var(--color-checks)"
            strokeWidth={1.4}
            strokeDasharray="4 3"
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ChartContainer>
      <small className="mt-2 block text-[12px] text-text-faint">
        Update checks count networks, not installs; they include versions before 0.1.5.
      </small>
    </AnalyticsPanel>
  )
}
