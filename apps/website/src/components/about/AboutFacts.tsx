import { FACTS } from '../../content/about'
import { d } from '../../lib/style'

/** Three facts about Forge, big, in a lined grid. */
export function AboutFacts(): React.JSX.Element {
  return (
    <section className="mt-24 grid border-t border-l border-line sm:mt-[120px] md:grid-cols-3">
      {FACTS.map((f, i) => (
        <div
          key={f.big}
          data-reveal
          style={d(i * 90)}
          className="border-r border-b border-line px-8 py-9"
        >
          <strong className="block text-5xl leading-none font-light tracking-[-0.04em] sm:text-[56px]">
            {f.big}
          </strong>
          <p className="mt-4 max-w-[30ch] text-[15px] text-muted text-pretty">{f.text}</p>
        </div>
      ))}
    </section>
  )
}
