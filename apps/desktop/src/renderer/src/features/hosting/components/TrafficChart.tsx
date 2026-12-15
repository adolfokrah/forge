import { Area, ComposedChart, Line } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@renderer/components/ui/chart'
import { TRAFFIC_CHART } from '../lib/analytics-format'
import type { AnalyticsView } from '../hooks/useAnalytics'
import { AnalyticsPanel } from './AnalyticsPanel'

/** Visitors (area) and page views (dashed) per day (frames: .w3 Traffic). */
export function TrafficChart({ view }: { view: AnalyticsView }): React.JSX.Element {
  return (
    <AnalyticsPanel
      title="Traffic"
      aside={
        <span className="flex items-center gap-[6px] text-[12px] font-normal text-text-muted">
          <i className="h-[2px] w-[10px] bg-brand" />
          Visitors
          <i className="ml-2 h-[2px] w-[10px] bg-text-muted" />
          Page views
        </span>
      }
    >
      <ChartContainer config={TRAFFIC_CHART} className="aspect-auto h-[130px] w-full">
        <ComposedChart data={view.points} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <ChartTooltip cursor={false} content={<ChartTooltipContent labelKey="label" />} />
          <Area
            dataKey="visitors"
            type="linear"
            stroke="var(--color-visitors)"
            strokeWidth={2}
            fill="var(--color-visitors)"
            fillOpacity={0.15}
            isAnimationActive={false}
          />
          <Line
            dataKey="pageViews"
            type="linear"
            stroke="var(--color-pageViews)"
            strokeWidth={1.4}
            strokeDasharray="4 3"
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ChartContainer>
    </AnalyticsPanel>
  )
}
