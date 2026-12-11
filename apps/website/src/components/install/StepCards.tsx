import type { Step } from '../../content/install-steps'
import { d } from '../../lib/style'

/** The three install steps, each a card with its drawing, number, title and text. */
export function StepCards({ steps }: { steps: Step[] }): React.JSX.Element {
  return (
    <section className="mt-14 grid gap-4 md:grid-cols-3">
      {steps.map((s, i) => (
        <article
          key={s.title}
          className="blur-in overflow-hidden rounded-xl border border-line bg-ink-2"
          style={d(320 + i * 100)}
        >
          <div
            aria-hidden="true"
            className="relative grid h-[260px] place-items-center overflow-hidden border-b border-line bg-[radial-gradient(120%_90%_at_50%_0%,#161616,#0b0b0b)]"
          >
            {s.art}
          </div>
          <div className="px-6 pt-6 pb-7">
            <span className="text-[13px] text-faint tabular-nums">0{i + 1}</span>
            <h2 className="mt-2 text-lg font-medium">{s.title}</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted text-pretty">{s.body}</p>
          </div>
        </article>
      ))}
    </section>
  )
}
