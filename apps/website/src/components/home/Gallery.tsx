import { miniSitesBottom, miniSitesTop } from '../showcase/MiniSites'
import { MarqueeRow } from './MarqueeRow'

/** Example sites scrolling past in two rows. */
export function Gallery(): React.JSX.Element {
  return (
    <section id="examples" className="scroll-mt-16 pt-36 sm:pt-48">
      <div className="px-5 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6">
          <h2
            data-reveal
            className="max-w-lg text-4xl leading-[1.1] font-light tracking-[-0.03em] text-balance sm:text-5xl"
          >
            Sites you could finish this weekend
          </h2>
          <p
            data-reveal
            style={{ '--d': '120ms' } as React.CSSProperties}
            className="max-w-[36ch] text-muted text-pretty"
          >
            Each one starts as a short description and is shaped in conversation.
          </p>
        </div>
      </div>
      <div
        data-reveal
        style={{ '--d': '200ms' } as React.CSSProperties}
        className="mt-14 space-y-3"
      >
        <MarqueeRow sites={miniSitesTop} />
        <MarqueeRow sites={miniSitesBottom} reverse />
      </div>
    </section>
  )
}
