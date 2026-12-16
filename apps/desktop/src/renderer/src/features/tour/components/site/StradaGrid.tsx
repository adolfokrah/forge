import { STRADA_PRODUCTS } from '../../lib/strada'
import { StradaCard } from './StradaCard'

/** Strada's best sellers: four pairs, the first with "Add to bag". */
export function StradaGrid({
  assets,
  added
}: {
  assets: string | null
  added: boolean
}): React.JSX.Element {
  return (
    <section className="sd-best">
      <div className="sd-best-head">
        <h2>The perfect pair for every day</h2>
        <span className="sd-more">View all</span>
      </div>
      <div className="sd-grid">
        {STRADA_PRODUCTS.map((p, i) => (
          <StradaCard key={p.name} product={p} assets={assets} bagButton={i === 0} added={added} />
        ))}
      </div>
    </section>
  )
}
