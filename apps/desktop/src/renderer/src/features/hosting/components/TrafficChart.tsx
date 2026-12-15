import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@renderer/components/ui/chart'
import { TRAFFIC_CHART } from '../lib/analytics-format'
import { fmt } from '../lib/number-format'
import type { AnalyticsView } from '../hooks/useAnalytics'
import { AnalyticsPanel } from './AnalyticsPanel'
import { TrafficLegend } from './TrafficLegend'

/** Visitors (area), page views (dashed) and errors per day, with a crosshair tooltip. */
export function TrafficChart({ view }: { view: AnalyticsView }): React.JSX.Element {
  return (
    <AnalyticsPanel title="Traffic" sub="per day" aside={<TrafficLegend />}>
      <ChartContainer config={TRAFFIC_CHART} className="aspect-auto h-[200px] w-full">
        <ComposedChart data={view.points} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="traffic-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--color-visitors)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--color-visitors)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={24}
            fontSize={11.5}
          />
          <YAxis
            width={36}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            tickFormatter={fmt}
            fontSize={11.5}
          />
          <ChartTooltip
            cursor={{ stroke: 'var(--text-faint)', strokeDasharray: '3 3' }}
            content={<ChartTooltipContent indicator="line" />}
          />
          <Area
            dataKey="visitors"
            type="monotone"
            stroke="var(--color-visitors)"
            strokeWidth={2}
            fill="url(#traffic-fill)"
            activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--ink-2)' }}
            isAnimationActive={false}
          />
          <Line
            dataKey="pageViews"
            type="monotone"
            stroke="var(--color-pageViews)"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--ink-2)' }}
            isAnimationActive={false}
          />
          <Line
            dataKey="errors"
            type="monotone"
            stroke="var(--color-errors)"
            strokeWidth={1.5}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--ink-2)' }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ChartContainer>
    </AnalyticsPanel>
  )
}
