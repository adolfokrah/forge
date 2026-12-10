// A plain text page (Privacy, Code signing policy): back link, title, sections.
export type DocSection = { title: string; body: React.ReactNode }

export function DocPage({
  title,
  lede,
  sections
}: {
  title: string
  lede: string
  sections: DocSection[]
}) {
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
        <div className="mx-auto max-w-3xl">
          <h1 className="text-5xl leading-[1.02] font-light tracking-[-0.04em] sm:text-7xl">{title}</h1>
          <p className="mt-5 max-w-[52ch] text-lg text-muted text-pretty">{lede}</p>
          <div className="mt-16 space-y-12">
            {sections.map((s) => (
              <section key={s.title}>
                <h2 className="text-2xl font-normal tracking-tight">{s.title}</h2>
                <div className="mt-4 space-y-4 leading-relaxed text-muted text-pretty">{s.body}</div>
              </section>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}
