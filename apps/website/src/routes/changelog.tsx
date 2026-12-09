import { createFileRoute } from '@tanstack/react-router'
import { RELEASES } from '../content/changelog'

export const Route = createFileRoute('/changelog')({
  head: () => ({ meta: [{ title: 'Changelog · Forge' }, { name: 'description', content: 'What’s new in each version of Forge.' }] }),
  component: Changelog
})

const formatDate = (iso: string): string =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

function Changelog() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line/60 bg-ink/85 px-5 backdrop-blur sm:px-8">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between">
          <a href="/" className="flex items-center gap-2.5" aria-label="Forge home">
            <img src="/logo.png" alt="" width={24} height={24} className="size-6" />
            <span className="text-[17px] font-semibold tracking-tight">Forge</span>
          </a>
          <a href="/" className="text-sm text-muted transition-colors hover:text-paper">
            ← Back to Forge
          </a>
        </nav>
      </header>

      <main className="px-5 pt-20 pb-36 sm:px-8 sm:pt-28">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-5xl leading-[1.02] font-light tracking-[-0.04em] sm:text-7xl">Changelog</h1>
          <p className="mt-5 max-w-[48ch] text-lg text-muted text-pretty">
            New features, improvements and fixes in each version of Forge. Forge updates itself, so you’re always on the
            latest.
          </p>

          <ol className="mt-20 space-y-20 sm:mt-28 sm:space-y-28">
            {RELEASES.map((r) => (
              <li key={r.version} id={`v${r.version}`} className="grid scroll-mt-24 gap-6 md:grid-cols-[200px_1fr] md:gap-16">
                <div className="md:sticky md:top-28 md:self-start">
                  <p className="font-mono text-sm text-paper">v{r.version}</p>
                  <p className="mt-1 text-sm text-faint">
                    <time dateTime={r.date}>{formatDate(r.date)}</time>
                  </p>
                </div>
                <article className="border-t border-line pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-16">
                  <h2 className="text-3xl font-normal tracking-tight text-balance">{r.title}</h2>
                  {r.summary && <p className="mt-4 max-w-[60ch] leading-relaxed text-muted text-pretty">{r.summary}</p>}
                  {r.sections.map((s) => (
                    <section key={s.heading} className="mt-9">
                      <h3 className="text-[13px] font-medium tracking-wide text-faint uppercase">{s.heading}</h3>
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
            ))}
          </ol>
        </div>
      </main>
    </>
  )
}
