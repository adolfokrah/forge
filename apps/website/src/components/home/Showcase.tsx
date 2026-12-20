import { showcase } from '../../content/home'
import { Placeholder } from '../Placeholder'
import { PointIcon } from './PointIcon'
import { PublishTargets } from './PublishTargets'
import { CARDS } from './showcase-cards'

/** From one sentence to something real: each thing Forge makes, with its picture and points. */
export function Showcase(): React.JSX.Element {
  return (
    <section className="px-5 pt-32 sm:px-8 sm:pt-44">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <h2
            data-reveal
            className="text-4xl leading-[1.1] font-light tracking-[-0.03em] text-balance sm:text-5xl"
          >
            From one sentence to something real
          </h2>
          <p
            data-reveal
            style={{ '--d': '120ms' } as React.CSSProperties}
            className="mt-5 max-w-[56ch] text-lg leading-relaxed text-muted text-pretty"
          >
            Websites, mobile apps, desktop apps, designs and videos, all made by asking. Everything
            happens inside ForgeAi: no code editor, no hosting dashboard, no settings to copy around.
          </p>
        </div>

        <div className="mt-20 space-y-20 sm:space-y-28">
          {showcase.map((item, i) => (
            <article
              key={item.id}
              id={item.id}
              className="grid scroll-mt-24 items-center gap-8 md:grid-cols-2 md:gap-14 lg:gap-20"
            >
              <div data-reveal className={i % 2 ? 'md:order-2' : ''}>
                <h3 className="text-2xl font-normal tracking-tight text-balance">{item.title}</h3>
                <p className="mt-4 max-w-[46ch] leading-relaxed text-muted text-pretty">
                  {item.body}
                </p>
                {item.points && (
                  <ul className="mt-8 max-w-[46ch] divide-y divide-line/70 border-y border-line/70">
                    {item.points.map((pt) => (
                      <li key={pt} className="group/pt flex items-center gap-4 py-3.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-gradient-to-b from-ink-3 to-ink-2 text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] transition-colors duration-200 group-hover/pt:border-faint/60">
                          <PointIcon text={pt} />
                        </span>
                        <span className="text-[15px] text-paper/85">{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {item.stores && <PublishTargets />}
              </div>
              <div
                data-reveal
                style={{ '--d': '140ms' } as React.CSSProperties}
                className={i % 2 ? 'md:order-1' : ''}
              >
                {(() => {
                  const Card = CARDS[item.id]
                  return Card ? (
                    <Card />
                  ) : (
                    <Placeholder label={item.image} ratio="5 / 4" className="rounded-xl" />
                  )
                })()}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
