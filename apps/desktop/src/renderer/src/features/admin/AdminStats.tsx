import { Icon } from '@renderer/components/ui/Icon'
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
    <div className="dd-view admin-stats">
      <StatsToolbar
        days={days}
        setDays={stats.setDays}
        isFetching={stats.isFetching}
        refresh={stats.refresh}
      />

      {error && <div className="msg-error">{error}</div>}
      {!data && !error && (
        <div className="thinking">
          <Icon name="loading" spin /> Loading…
        </div>
      )}

      {data && (
        <>
          <KpiTiles kpis={stats.kpis} />
          <ActivityWidget
            activeChart={stats.activeChart}
            downloadsChart={stats.downloadsChart}
            checksChart={stats.checksChart}
          />
          <BreakdownWidgets data={data} days={days} range={stats.range} />
        </>
      )}
    </div>
  )
}
