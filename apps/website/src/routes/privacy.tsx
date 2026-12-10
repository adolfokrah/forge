import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/privacy')({
  head: () => ({
    meta: [
      { title: 'Privacy · Forge' },
      { name: 'description', content: 'What Forge and Forge hosting send and keep, and how to turn it off.' }
    ]
  }),
  component: Privacy
})

const ISSUES_URL = 'https://github.com/adolfokrah/forge/issues'

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: 'The Forge app',
    body: (
      <>
        <p>
          Your projects, code and chats stay on your computer. Forge doesn’t send them anywhere unless you publish a site,
          push to GitHub, or use a connector you added.
        </p>
        <p>
          Once a day, Forge sends one anonymous usage heartbeat: a random install ID made on your computer, the Forge
          version, your operating system and processor type, whether an AI is set up (and which one), and whether you’ve
          published a site. It holds no name, email, project or code, and no IP address is stored. The same install ID
          goes with update downloads, so each update counts once per computer. Turn both off in Settings › Forge ›
          Privacy.
        </p>
      </>
    )
  },
  {
    title: 'The AI',
    body: (
      <p>
        Forge runs Claude or ChatGPT (Codex) on your computer, signed in with your own account or API key. What you send
        the AI goes to Anthropic or OpenAI under their terms; Forge never sees your sign-in.
      </p>
    )
  },
  {
    title: 'Forge hosting',
    body: (
      <p>
        When you publish, Forge hosting keeps your site’s files, the site name and owner, any custom domains, and your
        GitHub account ID and username, which is how you sign in. If your GitHub profile shows an email address, it’s kept
        to send you usage and billing alerts. Visitor counts for your sites hold no cookies or personal data.
      </p>
    )
  },
  {
    title: 'Payments',
    body: (
      <p>
        Forge Pro is paid through Stripe. Your card and payment details go to Stripe; Forge never sees them.
      </p>
    )
  },
  {
    title: 'Downloads',
    body: (
      <p>
        Downloads of Forge are counted by version, system and country, without IP addresses or browser details. When
        an installed Forge checks for updates, the check is counted by system and country too: only a one-way code made
        from the network address and the day is kept, it changes every day, and the address itself is never stored.
      </p>
    )
  },
  {
    title: 'Questions',
    body: (
      <p>
        Ask on{' '}
        <a href={ISSUES_URL} className="text-paper underline underline-offset-4">
          GitHub
        </a>
        .
      </p>
    )
  }
]

function Privacy() {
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
          <h1 className="text-5xl leading-[1.02] font-light tracking-[-0.04em] sm:text-7xl">Privacy</h1>
          <p className="mt-5 max-w-[52ch] text-lg text-muted text-pretty">
            What Forge and Forge hosting send and keep.
          </p>
          <div className="mt-16 space-y-12">
            {SECTIONS.map((s) => (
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
