import { faqs } from '../../content/home'
import { Plus } from './Plus'

/** Common questions, each opening on click. */
export function Faq(): React.JSX.Element {
  return (
    <section id="faq" className="scroll-mt-16 px-5 pt-36 sm:px-8 sm:pt-48">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12">
        <h2
          data-reveal
          className="text-4xl leading-[1.1] font-light tracking-[-0.03em] lg:col-span-4 sm:text-5xl"
        >
          Questions
        </h2>
        <div className="border-t border-line lg:col-span-8">
          {faqs.map(([q, a], i) => (
            <details
              key={q}
              data-reveal
              style={{ '--d': `${i * 60}ms` } as React.CSSProperties}
              className="group border-b border-line"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-lg transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
                {q}
                <Plus className="size-4 shrink-0 text-faint transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="max-w-[62ch] pb-7 leading-relaxed text-muted text-pretty">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
