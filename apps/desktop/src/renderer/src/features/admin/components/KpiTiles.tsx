import { KpiCard } from '@renderer/features/hosting/components/KpiCard'
import type { Kpi } from '../types'

/** The number tiles at the top of the stats. */
export function KpiTiles({ kpis }: { kpis: Kpi[] }): React.JSX.Element {
  return (
    <div className="grid grid-cols-5 gap-2">
      {kpis.map((k) => (
        <KpiCard key={k.label} label={k.label} value={k.value} note={k.sub ?? ''} title={k.title} />
      ))}
    </div>
  )
}
