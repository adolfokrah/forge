import { Spinner } from '@renderer/components/ui/spinner'
import { useAdminStats } from './hooks/useAdminStats'
import { StatsToolbar } from './components/StatsToolbar'
import { KpiTiles } from './components/KpiTiles'
import { ActivityWidget } from './components/ActivityWidget'
import { BreakdownWidgets } from './components/BreakdownWidgets'

// Forge's own numbers, for Forge's admins only (Forge Cloud refuses everyone else):
// downloads, active installs, who set up an AI or published, and Pro revenue.

/** Settings › Admin: Forge's stats for the chosen range. */
export function AdminStats(): React.JSX.Element {
  const stats = useAdminStats()
  const { days, data, error } = stats

  return (
    <div className="flex flex-col gap-3">
      <StatsToolbar
        days={days}
        setDays={stats.setDays}
        isFetching={stats.isFetching}
        refresh={stats.refresh}
      />
      {error && <p className="text-[13.5px] text-destructive">{error}</p>}
      {!data && !error && (
        <p className="flex items-center gap-2 text-[13.5px] text-text-muted">
          <Spinner /> Loading…
        </p>
      )}
      {data && (
        <>
          <KpiTiles kpis={stats.kpis} />
          <ActivityWidget points={stats.points} />
          <BreakdownWidgets
            versions={stats.versions}
            systems={stats.systems}
            countries={stats.countries}
            days={days}
            range={stats.range}
          />
        </>
      )}
    </div>
  )
}
