import { cn } from '@renderer/lib/cn'
import { OLD_HEADLINE } from '../../lib/artifacts-scene'
import { LoafArt } from './LoafArt'

/** The bakery's hero, in one of the three directions the Artifacts clip sketches. */
export function BakeryHero({
  variant,
  rounded,
  headline = OLD_HEADLINE,
  anchor,
  headlineAnchor,
  retyping,
  pick
}: {
  variant: 'bold' | 'editorial' | 'split'
  rounded: boolean
  headline?: string
  /** `data-tour` names for the camera: the whole hero, and its headline. */
  anchor?: string
  headlineAnchor?: string
  /** The headline is being retyped on the board. */
  retyping?: boolean
  /** The preview's Select tool over it: hovering, or picked. */
  pick?: 'hover' | 'picked' | null
}): React.JSX.Element {
  return (
    <section className={cn('bk-hero', variant)} data-tour={anchor}>
      <div className="bk-hero-text">
        <span className="bk-eyebrow">Neighbourhood bakery · Est. 2009</span>
        <h1 className={cn(retyping && 'tour-retype')} data-tour={headlineAnchor}>
          {headline}
          {retyping && <span className="tour-caret" />}
        </h1>
        <p>
          Slow-fermented sourdough, flaky pastries and seasonal tarts, baked every morning on Linden
          Street.
        </p>
        <div className="bk-cta">
          <span className={cn('bk-btn', rounded && 'round')} data-tour="hero-cta">
            Order for pickup
          </span>
          <span className="bk-more">See this week&apos;s bakes →</span>
        </div>
      </div>
      {pick && (
        <div className="bk-pick">
          <span>{pick === 'picked' ? '1' : 'section.bk-hero'}</span>
        </div>
      )}
      {variant !== 'bold' && (
        <div className="bk-art">
          <LoafArt />
          <span className="bk-badge">
            <b>Out of the oven</b>
            Every day at 7:00
          </span>
        </div>
      )}
    </section>
  )
}
