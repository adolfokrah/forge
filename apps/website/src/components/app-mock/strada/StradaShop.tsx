import { STRADA_MORE, STRADA_PRODUCTS, type StradaPageId } from '../../../content/app-mock'
import { StradaCard } from './StradaCard'

/** Strada's shop page: filters and every pair in a grid. */
export function StradaShop({ go }: { go?: (page: StradaPageId) => void }): React.JSX.Element {
  return (
    <section className="sd-page">
      <div className="sd-crumbs">Home / Shop all</div>
      <h1>Shop all</h1>
      <div className="sd-filters">
        <i className="on">All</i>
        <i>Running</i>
        <i>Lifestyle</i>
        <i>New in</i>
      </div>
      <div className="sd-grid">
        {[...STRADA_PRODUCTS, ...STRADA_MORE].map((p) => (
          <StradaCard key={p.name} product={p} open={go && (() => go('product'))} />
        ))}
      </div>
    </section>
  )
}
