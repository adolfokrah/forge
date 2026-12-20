import { d } from '../../lib/style'

/** The photo beside the story of why Forge exists, with its pull quote. */
export function AboutStory(): React.JSX.Element {
  return (
    <section className="mt-20 grid items-start gap-10 sm:mt-[104px] lg:grid-cols-[5fr_6fr] lg:gap-[72px]">
      <figure
        data-reveal
        className="h-[340px] overflow-hidden rounded-xl border border-line bg-ink-3 sm:h-[460px] lg:h-[560px]"
      >
        {/* Photo: mehdi lamaaffar on Unsplash (public/about/CREDITS.md) */}
        <img
          src="/about/laptop.webp"
          alt="Someone working at a laptop in the evening"
          width={1000}
          height={667}
          loading="lazy"
          decoding="async"
          className="size-full object-cover saturate-[0.9]"
        />
      </figure>
      <div data-reveal style={d(140)}>
        <p className="text-xs font-medium tracking-[0.12em] text-faint uppercase">
          Why forgeAi exists
        </p>
        <h2 className="mt-[18px] max-w-[18ch] text-4xl leading-[1.08] font-light tracking-[-0.035em] text-balance sm:text-[44px]">
          Close the gap between the idea and the first version.
        </h2>
        <p className="mt-[18px] max-w-[56ch] text-[17px] leading-[1.7] text-muted text-pretty">
          Website builders give you a template and a hundred settings. Hiring a developer takes
          weeks and a budget. In between sits everyone with a bakery, a studio or a side project and
          a clear picture in their head.
        </p>
        <p className="mt-[18px] max-w-[56ch] text-[17px] leading-[1.7] text-muted text-pretty">
          forgeAi sits in that gap. You talk, it writes the code, and the page changes in front of
          you. When it’s right, you publish it, or take the code and host it anywhere.
        </p>
        <blockquote className="mt-10 max-w-[24ch] border-l-2 border-paper pl-6 text-[26px] leading-[1.25] font-light tracking-[-0.02em] sm:text-[30px]">
          “The conversation, the code and the result should live in one place.”
        </blockquote>
      </div>
    </section>
  )
}
