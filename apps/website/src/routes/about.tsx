import { createFileRoute } from '@tanstack/react-router'
import { ClosingPanel, SiteFooter, SiteNav } from '../components/site'
import { BlurWords, useReveal } from '../lib/motion'

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [
      { title: 'About · Forge' },
      {
        name: 'description',
        content:
          'Why Forge exists: a free, open-source app that closes the gap between the idea for a website and its first version.'
      }
    ]
  }),
  component: About
})

const d = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties

const FACTS = [
  { big: '$0', text: 'Forge is free to download and use, with every feature included.' },
  { big: 'Open', text: 'Every line of the app is public on GitHub. Read it, change it, help build it.' },
  { big: 'Yours', text: 'Sites are ordinary project folders on your computer, not locked into a platform.' }
]

function About() {
  useReveal()
  return (
    <>
      <SiteNav current="/about" />
      <main className="px-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Centred opening */}
          <section className="pt-20 text-center sm:pt-[104px]">
            <p className="blur-in text-xs font-medium tracking-[0.12em] text-faint uppercase">Our story</p>
            <h1 className="mx-auto mt-5 max-w-[14ch] text-5xl leading-none font-light tracking-[-0.045em] text-balance sm:text-7xl lg:text-[96px]">
              <BlurWords text="A website should start with a sentence" start={100} />
            </h1>
            <p className="blur-in mx-auto mt-6 max-w-[52ch] text-lg leading-relaxed text-muted text-pretty" style={d(520)}>
              Forge began with a simple frustration: the people with the clearest ideas for their sites were the ones
              least able to build them.
            </p>
          </section>

          {/* Photo beside the story */}
          <section className="mt-20 grid items-start gap-10 sm:mt-[104px] lg:grid-cols-[5fr_6fr] lg:gap-[72px]">
            <figure
              data-reveal
              className="h-[340px] overflow-hidden rounded-xl border border-line bg-ink-3 sm:h-[460px] lg:h-[560px]"
            >
              {/* Photo: mehdi lamaaffar on Unsplash (public/about/CREDITS.md) */}
              <img
                src="/about/laptop.jpg"
                alt="Someone working at a laptop in the evening"
                width={1000}
                height={667}
                loading="lazy"
                decoding="async"
                className="size-full object-cover saturate-[0.9]"
              />
            </figure>
            <div data-reveal style={d(140)}>
              <p className="text-xs font-medium tracking-[0.12em] text-faint uppercase">Why Forge exists</p>
              <h2 className="mt-[18px] max-w-[18ch] text-4xl leading-[1.08] font-light tracking-[-0.035em] text-balance sm:text-[44px]">
                Close the gap between the idea and the first version.
              </h2>
              <p className="mt-[18px] max-w-[56ch] text-[17px] leading-[1.7] text-muted text-pretty">
                Website builders give you a template and a hundred settings. Hiring a developer takes weeks and a
                budget. In between sits everyone with a bakery, a studio or a side project and a clear picture in their
                head.
              </p>
              <p className="mt-[18px] max-w-[56ch] text-[17px] leading-[1.7] text-muted text-pretty">
                Forge sits in that gap. You talk, it writes the code, and the page changes in front of you. When it’s
                right, you publish it, or take the code and host it anywhere.
              </p>
              <blockquote className="mt-10 max-w-[24ch] border-l-2 border-paper pl-6 text-[26px] leading-[1.25] font-light tracking-[-0.02em] sm:text-[30px]">
                “The conversation, the code and the result should live in one place.”
              </blockquote>
            </div>
          </section>

          {/* Three facts */}
          <section className="mt-24 grid border-t border-l border-line sm:mt-[120px] md:grid-cols-3">
            {FACTS.map((f, i) => (
              <div key={f.big} data-reveal style={d(i * 90)} className="border-r border-b border-line px-8 py-9">
                <strong className="block text-5xl leading-none font-light tracking-[-0.04em] sm:text-[56px]">
                  {f.big}
                </strong>
                <p className="mt-4 max-w-[30ch] text-[15px] text-muted text-pretty">{f.text}</p>
              </div>
            ))}
          </section>

          <div data-reveal>
            <ClosingPanel />
          </div>
        </div>
      </main>
      <div className="mt-24">
        <SiteFooter />
      </div>
    </>
  )
}
