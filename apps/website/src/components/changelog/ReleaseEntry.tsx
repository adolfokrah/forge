import type { Release } from '../../content/changelog'
import { formatDate } from '../../lib/format-date'

/** One version in the changelog: its number and date beside what changed. */
export function ReleaseEntry({ r }: { r: Release }): React.JSX.Element {
  return (
    <li id={`v${r.version}`} className="grid scroll-mt-24 gap-6 md:grid-cols-[200px_1fr] md:gap-16">
      <div className="md:sticky md:top-28 md:self-start">
        <p className="font-mono text-sm text-paper">v{r.version}</p>
        <p className="mt-1 text-sm text-faint">
          <time dateTime={r.date}>{formatDate(r.date)}</time>
        </p>
      </div>
      <article className="border-t border-line pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-16">
        <h2 className="text-3xl font-normal tracking-tight text-balance">{r.title}</h2>
        {r.summary && (
          <p className="mt-4 max-w-[60ch] leading-relaxed text-muted text-pretty">{r.summary}</p>
        )}
        {r.sections.map((s) => (
          <section key={s.heading} className="mt-9">
            <h3 className="text-[13px] font-medium tracking-wide text-faint uppercase">
              {s.heading}
            </h3>
            <ul className="mt-4 space-y-3">
              {s.items.map((it) => (
                <li key={it} className="flex gap-3 leading-relaxed text-muted text-pretty">
                  <span aria-hidden="true" className="mt-3 h-px w-3 shrink-0 bg-faint" />
                  {it}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    </li>
  )
}
