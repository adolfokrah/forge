import type { Kpi } from '../types'

/** The row of number tiles at the top of the stats. */
export function KpiTiles({ kpis }: { kpis: Kpi[] }): React.JSX.Element {
  return (
    <div className="dd-kpis">
      {kpis.map((k) => (
        <div key={k.label} className="dd-kpi" title={k.title}>
          <span className="dd-kpi-label">{k.label}</span>
          <span className="dd-kpi-value">{k.value}</span>
          {k.sub && <span className="dd-kpi-sub">{k.sub}</span>}
        </div>
      ))}
    </div>
  )
}
