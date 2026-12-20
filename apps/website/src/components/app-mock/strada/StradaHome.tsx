import { STRADA_PRODUCTS, stradaPhoto, type StradaPageId } from '../../../content/app-mock'
import { StradaCard } from './StradaCard'
import { StradaNewsletter } from './StradaNewsletter'
import { StradaStory } from './StradaStory'
import { StradaTiles } from './StradaTiles'
import { linkTo } from './linkTo'

/** Strada's home page: the running hero with the summer drop, free returns, best sellers, activities, the story and the newsletter. */
export function StradaHome({
  go,
  add,
  added = false
}: {
  go?: (page: StradaPageId) => void
  add?: () => void
  added?: boolean
}): React.JSX.Element {
  return (
    <>
      <section className="sd-hero">
        <div className="sd-hero-photo" style={{ backgroundImage: stradaPhoto('run-bridge.webp') }} />
        <div className="sd-hero-copy">
          <h1>
            Redefining footwear{' '}
            <br />
            for everyday miles.
          </h1>
          <p>Light, springy, made to be worn every day.</p>
          <span className="sd-btn" {...linkTo(go && (() => go('shop')))}>
            Shop now
          </span>
        </div>
        <div className="sd-promo">
          <div style={{ backgroundImage: stradaPhoto('model-orange.webp') }} />
          <span>
            <small>Summer drop</small>The Strada 02 collection<b>Explore collection →</b>
          </span>
        </div>
      </section>
      <div className="sd-returns">Free returns within 30 days</div>
      <section className="sd-best">
        <div className="sd-best-head">
          <h2>The perfect pair for every day</h2>
          <span className="sd-more" {...linkTo(go && (() => go('shop')))}>View all</span>
        </div>
        <div className="sd-grid">
          {STRADA_PRODUCTS.map((p, i) => (
            <StradaCard
              key={p.name}
              product={p}
              open={go && (() => go('product'))}
              bagButton={i === 0}
              add={add}
              added={i === 0 && added}
            />
          ))}
        </div>
      </section>
      <StradaTiles go={go} />
      <StradaStory />
      <StradaNewsletter />
    </>
  )
}
