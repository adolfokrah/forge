import { cn } from '@renderer/lib/cn'
import { stradaPhoto } from '../../lib/strada'

/** Strada's hero: one big rounded running photo, the line over it, and the summer drop card. */
export function StradaHero({
  assets,
  promo
}: {
  assets: string | null
  /** The summer drop card has been built. */
  promo: boolean
}): React.JSX.Element {
  return (
    <section className="sd-hero" data-tour="hero-pick">
      <div
        className="sd-hero-photo sd-kb"
        style={{ backgroundImage: stradaPhoto(assets, 'run-bridge.jpg') }}
      />
      <div className="sd-hero-copy">
        <h1>
          Redefining footwear
          <br />
          for everyday miles.
        </h1>
        <p>Light, springy, made to be worn every day.</p>
        <span className="sd-btn">Shop now</span>
      </div>
      <div className={cn('sd-promo tour-in', promo && 'on')}>
        <div style={{ backgroundImage: stradaPhoto(assets, 'model-orange.jpg') }} />
        <span>
          <small>Summer drop</small>The Strada 02 collection<b>Explore collection →</b>
        </span>
      </div>
    </section>
  )
}
