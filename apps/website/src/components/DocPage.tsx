import { BackHeader } from './site/BackHeader'

export type DocSection = { title: string; body: React.ReactNode }

/** A plain text page (Privacy, Code signing policy): back link, title, sections. */
export function DocPage({
  title,
  lede,
  sections
}: {
  title: string
  lede: string
  sections: DocSection[]
}): React.JSX.Element {
  return (
    <>
      <BackHeader />

      <main className="px-5 pt-20 pb-36 sm:px-8 sm:pt-28">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-5xl leading-[1.02] font-light tracking-[-0.04em] sm:text-7xl">
            {title}
          </h1>
          <p className="mt-5 max-w-[52ch] text-lg text-muted text-pretty">{lede}</p>
          <div className="mt-16 space-y-12">
            {sections.map((s) => (
              <section key={s.title}>
                <h2 className="text-2xl font-normal tracking-tight">{s.title}</h2>
                <div className="mt-4 space-y-4 leading-relaxed text-muted text-pretty">
                  {s.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}
