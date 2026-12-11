import { d } from '../../lib/style'
import { BlurWords } from '../BlurWords'

/** The About page's centred opening: eyebrow, headline and lead. */
export function AboutOpening(): React.JSX.Element {
  return (
    <section className="pt-20 text-center sm:pt-[104px]">
      <p className="blur-in text-xs font-medium tracking-[0.12em] text-faint uppercase">
        Our story
      </p>
      <h1 className="mx-auto mt-5 max-w-[14ch] text-5xl leading-none font-light tracking-[-0.045em] text-balance sm:text-7xl lg:text-[96px]">
        <BlurWords text="A website should start with a sentence" start={100} />
      </h1>
      <p
        className="blur-in mx-auto mt-6 max-w-[52ch] text-lg leading-relaxed text-muted text-pretty"
        style={d(520)}
      >
        Forge began with a simple frustration: the people with the clearest ideas for their sites
        were the ones least able to build them.
      </p>
    </section>
  )
}
