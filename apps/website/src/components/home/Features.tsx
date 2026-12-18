import { features } from '../../content/home'
import { useSpotlight } from '../../hooks/useSpotlight'
import { AiLogos } from './AiLogos'
import { ConnectorLogos } from './ConnectorLogos'

/** The grid of features that usually need a developer; the cell under the cursor lights up. */
export function Features(): React.JSX.Element {
  const { trackPointer } = useSpotlight()
  return (
    <section id="features" className="scroll-mt-16 px-5 pt-36 sm:px-8 sm:pt-48">
      <div className="mx-auto max-w-6xl">
        <h2
          data-reveal
          className="max-w-xl text-4xl leading-[1.1] font-light tracking-[-0.03em] text-balance sm:text-5xl"
        >
          The parts that usually need a developer
        </h2>
        <div
          className="spotlight-grid mt-14 grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-3"
          onPointerMove={trackPointer}
        >
          {features.map(([title, body], i) => (
            <div
              key={title}
              data-reveal
              style={{ '--d': `${(i % 3) * 90}ms` } as React.CSSProperties}
              className="spotlight border-r border-b border-line p-7 sm:p-8"
            >
              <h3 className="font-medium">{title}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-muted text-pretty">{body}</p>
              {title === 'Connect your tools' && <ConnectorLogos />}
              {title === 'Choose your AI model' && <AiLogos />}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
