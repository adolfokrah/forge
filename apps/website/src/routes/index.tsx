import { createFileRoute } from '@tanstack/react-router'
import { AppleIcon, LinuxIcon, WindowsIcon } from '../components/OsIcons'
import { HeroObject } from '../components/HeroObject'
import { miniSitesBottom, miniSitesTop } from '../components/showcase/MiniSites'
import { Placeholder } from '../components/Placeholder'
import {
  DescribeCard,
  FigmaCard,
  PublishCard,
  VisitorsCard
} from '../components/feature-cards/FeatureCards'
import { useEffect, useRef } from 'react'
import { DOWNLOADS, OS_LABEL, useOs, type Os, DOWNLOAD_MAC_INTEL } from '../lib/os'

export const Route = createFileRoute('/')({ component: Home })

// TODO: point at the real installer page once it is hosted.
const DOWNLOAD_URL = '#download'
import { formatStars, useGitHubStars } from '../lib/github-stars'

const SOURCE_URL = 'https://github.com/adolfokrah/forge'

function Home() {
  useReveal()
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Showcase />
        <Features />
        <Statement />
        <Gallery />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  )
}

/* ---------- icons (inline, one stroke width) ---------- */

function GitHubIcon({ className = 'size-[18px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  )
}

// Small line icons for the showcase lists, picked by what each point is about.
const POINT_ICONS: [RegExp, string][] = [
  [/photo|screenshot|pdf/i, 'M3.5 4.5h13v11h-13z M3.5 12.5l3.5-3.5 3 3 2-2 4.5 4.5 M12.5 7.5h.01'],
  [
    /link/i,
    'M8.5 11.5l3-3 M7 9.5l-1.5 1.5a2.5 2.5 0 003.5 3.5l1.5-1.5 M13 10.5l1.5-1.5a2.5 2.5 0 00-3.5-3.5L9.5 7'
  ],
  [/model|claude|chatgpt/i, 'M4 7h10l-2.5-2.5 M16 13H6l2.5 2.5'],
  [
    /address|domain/i,
    'M10 3.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13z M3.5 10h13 M10 3.5c1.8 1.8 2.6 4 2.6 6.5s-.8 4.7-2.6 6.5c-1.8-1.8-2.6-4-2.6-6.5s.8-4.7 2.6-6.5z'
  ],
  [
    /again|change/i,
    'M15.5 8.5A5.5 5.5 0 005 7 M4.5 11.5A5.5 5.5 0 0015 13 M5 3.5V7h3.5 M15 16.5V13h-3.5'
  ],
  [/right now|live visitors/i, 'M3 10h3l2-4.5 4 9 2-4.5h3'],
  [
    /map|countries/i,
    'M10 16.5s5-4.3 5-8.5a5 5 0 00-10 0c0 4.2 5 8.5 5 8.5z M10 9.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z'
  ],
  [/pages|came from/i, 'M4 15.5V11 M8.7 15.5V7 M13.3 15.5V9 M18 15.5V4.5'],
  [
    /visiting/i,
    'M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5z M10 12a2 2 0 100-4 2 2 0 000 4z'
  ]
]

function PointIcon({ text }: { text: string }) {
  const d = POINT_ICONS.find(([re]) => re.test(text))?.[1] ?? 'M5 10.5l3 3 7-7.5'
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-[18px]"
    >
      <path d={d} />
    </svg>
  )
}

function Plus({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 3v10M3 8h10" strokeLinecap="round" />
    </svg>
  )
}

const OS_ICON: Record<Os, typeof AppleIcon> = {
  mac: AppleIcon,
  windows: WindowsIcon,
  linux: LinuxIcon
}

const ALL_OS: Os[] = ['mac', 'windows', 'linux']

function DownloadIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 2.5v8M4.5 7.5 8 11l3.5-3.5M3 13.5h10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// Offers the installer for the visitor's computer. On phones (or before the
// page has loaded) it falls back to the download section listing every system.
function DownloadButton({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const os = useOs()
  const Icon = os ? OS_ICON[os] : DownloadIcon
  const pad = size === 'sm' ? 'h-9 px-3.5 text-[13px]' : 'h-11 px-5 text-[15px]'
  return (
    <a
      href={os ? DOWNLOADS[os] : DOWNLOAD_URL}
      className={`inline-flex items-center gap-2 rounded-lg bg-paper font-medium text-ink transition-colors duration-200 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${pad}`}
    >
      <Icon className={size === 'sm' ? 'size-3.5' : 'size-4'} />
      {os ? `Download for ${OS_LABEL[os]}` : 'Download Forge'}
    </a>
  )
}

// The systems the main button doesn't cover, each a direct link.
function OtherPlatforms({ className = '' }: { className?: string }) {
  const os = useOs()
  const others = ALL_OS.filter((o) => o !== os)
  return (
    <p
      className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] text-faint ${className}`}
    >
      <span>{os ? 'Also free for' : 'Free for'}</span>
      {others.map((o) => {
        const Icon = OS_ICON[o]
        return (
          <a
            key={o}
            href={DOWNLOADS[o]}
            className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-paper"
          >
            <Icon className="size-3.5" />
            {OS_LABEL[o]}
          </a>
        )
      })}
      <a
        href={DOWNLOAD_MAC_INTEL}
        className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-paper"
      >
        Intel Mac
      </a>
    </p>
  )
}

/* ---------- motion ---------- */

// Headline words sharpen out of a blur one after another (CSS only, so it runs before hydration).
function BlurWords({
  text,
  start = 80,
  step = 70
}: {
  text: string
  start?: number
  step?: number
}) {
  return (
    <>
      {text.split(' ').map((w, i, all) => (
        <span
          key={i}
          className="blur-in inline-block"
          style={{ '--d': `${start + i * step}ms` } as React.CSSProperties}
        >
          {w}
          {i < all.length - 1 ? '\u00a0' : ''}
        </span>
      ))}
    </>
  )
}

// Fades [data-reveal] elements up out of a blur as they scroll into view. Anything
// already on screen when the page loads is shown straight away, so nothing flashes.
function useReveal() {
  useEffect(() => {
    const root = document.documentElement
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    for (const el of els)
      if (el.getBoundingClientRect().top < innerHeight * 0.9) el.classList.add('is-in')
    root.classList.add('reveal-on')
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    )
    for (const el of els) if (!el.classList.contains('is-in')) io.observe(el)
    return () => io.disconnect()
  }, [])
}

// Feeds the cursor position to the feature grid so the cell under it lights up.
function trackPointer(e: React.PointerEvent<HTMLElement>) {
  const cell = (e.target as HTMLElement).closest<HTMLElement>('.spotlight')
  if (!cell) return
  const r = cell.getBoundingClientRect()
  cell.style.setProperty('--mx', `${e.clientX - r.left}px`)
  cell.style.setProperty('--my', `${e.clientY - r.top}px`)
}

/* ---------- sections ---------- */

function Nav() {
  const stars = useGitHubStars()
  return (
    <header className="sticky top-0 z-20 border-b border-line/60 bg-ink/85 px-5 backdrop-blur sm:px-8">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between">
        <div className="flex items-center gap-10">
          <a href="/" className="flex items-center gap-2.5" aria-label="Forge home">
            <img src="/logo.png" alt="" width={24} height={24} className="size-6" />
            <span className="text-[17px] font-semibold tracking-tight">Forge</span>
          </a>
          <ul className="hidden items-center gap-7 text-sm text-muted md:flex">
            <li>
              <a href="#features" className="transition-colors hover:text-paper">
                Features
              </a>
            </li>
            <li>
              <a href="#pricing" className="transition-colors hover:text-paper">
                Pricing
              </a>
            </li>
            <li>
              <a href="#faq" className="transition-colors hover:text-paper">
                Questions
              </a>
            </li>
          </ul>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <a
            href={SOURCE_URL}
            aria-label={stars === null ? 'Forge on GitHub' : `Forge on GitHub, ${stars} stars`}
            className="inline-flex size-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-ink-3 hover:text-paper sm:size-auto sm:gap-2 sm:px-2.5 sm:py-2 sm:text-sm"
          >
            <GitHubIcon />
            {stars !== null && (
              <span
                className="hidden items-center gap-1 rounded-md bg-ink-3 px-1.5 py-0.5 text-xs text-paper tabular-nums sm:inline-flex"
                title={`${stars.toLocaleString()} stars on GitHub`}
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3 fill-current">
                  <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
                </svg>
                {formatStars(stars)}
              </span>
            )}
          </a>
          <DownloadButton size="sm" />
        </div>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section className="relative overflow-x-clip px-5 pt-16 sm:px-8 sm:pt-24">
      <div aria-hidden="true" className="hero-floor -top-16 h-[min(100vh,900px)]">
        <span />
        <span />
        <span />
      </div>
      <div className="relative mx-auto grid max-w-6xl items-center gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <h1 className="text-[44px] leading-[1.02] font-light tracking-[-0.035em] text-balance sm:text-6xl lg:text-[80px]">
            <BlurWords text="Build your website by describing it" />
          </h1>

          <p
            className="blur-in mt-6 max-w-[46ch] text-lg leading-relaxed text-muted text-pretty"
            style={{ '--d': '520ms' } as React.CSSProperties}
          >
            Forge is a free, open-source app that turns a conversation into a real website. You say
            what you want, it writes the code, and the page changes in front of you.
          </p>

          <p
            className="blur-in mt-5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-sm text-faint lg:justify-start"
            style={{ '--d': '640ms' } as React.CSSProperties}
          >
            Runs on the
            <span className="inline-flex items-center gap-1.5 text-paper">
              <img src="/claude.svg" alt="" width={16} height={16} className="size-4" />
              Claude
            </span>
            or
            <span className="inline-flex items-center gap-1.5 text-paper">
              <img src="/openai.svg" alt="" width={16} height={16} className="size-4" />
              ChatGPT
            </span>
            plan you already pay for
          </p>

          <div className="blur-in mt-9" style={{ '--d': '760ms' } as React.CSSProperties}>
            <DownloadButton />
          </div>
          <div className="blur-in" style={{ '--d': '840ms' } as React.CSSProperties}>
            <OtherPlatforms className="mt-5 lg:justify-start" />
          </div>
        </div>

        <div className="blur-in" style={{ '--d': '300ms' } as React.CSSProperties}>
          <HeroObject />
        </div>
      </div>

      <div className="hero-tilt-stage mx-auto mt-20 max-w-6xl">
        {/* On phones the app runs off the right edge at a readable size, like a peek into it. */}
        <div
          className="hero-tilt blur-in w-[760px] sm:w-auto"
          style={{ '--d': '1000ms' } as React.CSSProperties}
        >
          <HeroVideo />
        </div>
      </div>
    </section>
  )
}

// Forge adding a Bestsellers section to a shop from one chat message (recorded from
// apps/website/scenes). Plays once and rests on its last frame.
function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null)
  // With reduced motion, the finished frame stays still instead of playing.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) video.current?.pause()
    else void video.current?.play().catch(() => undefined)
  }, [])
  return (
    <div className="overflow-hidden rounded-xl border border-line shadow-[0_40px_120px_-40px_rgb(0_0_0/0.9)]">
      <video
        ref={video}
        className="hero-video"
        muted
        playsInline
        preload="metadata"
        poster="/hero/hero-poster.jpg"
        aria-label="Forge adding a Bestsellers section to a ceramics shop from one chat message, then trying Add to cart in the preview"
      >
        <source src="/hero/hero.mp4" type="video/mp4" />
        <source src="/hero/hero.webm" type="video/webm" />
      </video>
    </div>
  )
}

const CARDS: Record<string, () => React.JSX.Element> = {
  describe: DescribeCard,
  figma: FigmaCard,
  publish: PublishCard,
  visitors: VisitorsCard
}

const showcase: { id: string; title: string; body: string; image: string; points?: string[] }[] = [
  {
    id: 'describe',
    title: 'Describe it, and watch it get built',
    body: 'Type what you want in the chat box, the way you’d explain it to a friend. Add a photo, a screenshot or a link to a site you like. Forge writes the code and the preview fills in as each part lands.',
    image:
      'Chat box with a typed request and an attached screenshot, the preview updating beside it',
    points: [
      'Attach photos, screenshots and PDFs',
      'Paste a link to a site you like as a starting point',
      'Switch between Claude and ChatGPT models whenever you like'
    ]
  },
  {
    id: 'figma',
    title: 'Bring your own Figma design',
    body: 'Already designed it? Export your Figma file and drop it into the chat. Forge shows the pages it found, you pick the ones you want, and it builds them as real, working pages.',
    image: 'Figma picker listing website pages, phone screens and components to choose from'
  },
  {
    id: 'publish',
    title: 'Publish with one click',
    body: 'Press Publish and your site is online at a free Forge address. Change something later, publish again, and visitors see the new version. No servers or hosting dashboards to learn.',
    image: 'Publish button open, showing the live address of the site',
    points: [
      'A free Forge address to start with',
      'Your own domain with Hosting Pro',
      'Publish again whenever you change something',
      'See who’s visiting once the site is live'
    ]
  },
  {
    id: 'visitors',
    title: 'See who’s visiting',
    body: 'Once your site is live, Forge shows how many people are on it right now, where they come from on a world map, and which pages they read. No cookies, no tracking code to add.',
    image: 'Analytics with a world map of visitors',
    points: [
      'Live visitors, right now',
      'Countries and cities on a map',
      'Top pages and where visitors came from'
    ]
  }
]

function Showcase() {
  return (
    <section className="px-5 pt-32 sm:px-8 sm:pt-44">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <h2
            data-reveal
            className="text-4xl leading-[1.1] font-light tracking-[-0.03em] text-balance sm:text-5xl"
          >
            From one sentence to a live website
          </h2>
          <p
            data-reveal
            style={{ '--d': '120ms' } as React.CSSProperties}
            className="mt-5 max-w-[56ch] text-lg leading-relaxed text-muted text-pretty"
          >
            Everything happens inside Forge. No code editor, no hosting dashboard, no domain
            settings to copy from one site to another.
          </p>
        </div>

        <div className="mt-20 space-y-20 sm:space-y-28">
          {showcase.map((item, i) => (
            <article
              key={item.id}
              id={item.id}
              className="grid scroll-mt-24 items-center gap-8 md:grid-cols-2 md:gap-14 lg:gap-20"
            >
              <div data-reveal className={i % 2 ? 'md:order-2' : ''}>
                <h3 className="text-2xl font-normal tracking-tight text-balance">{item.title}</h3>
                <p className="mt-4 max-w-[46ch] leading-relaxed text-muted text-pretty">
                  {item.body}
                </p>
                {item.points && (
                  <ul className="mt-8 max-w-[46ch] divide-y divide-line/70 border-y border-line/70">
                    {item.points.map((pt) => (
                      <li key={pt} className="group/pt flex items-center gap-4 py-3.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-gradient-to-b from-ink-3 to-ink-2 text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] transition-colors duration-200 group-hover/pt:border-faint/60">
                          <PointIcon text={pt} />
                        </span>
                        <span className="text-[15px] text-paper/85">{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div
                data-reveal
                style={{ '--d': '140ms' } as React.CSSProperties}
                className={i % 2 ? 'md:order-1' : ''}
              >
                {(() => {
                  const Card = CARDS[item.id]
                  return Card ? (
                    <Card />
                  ) : (
                    <Placeholder label={item.image} ratio="5 / 4" className="rounded-xl" />
                  )
                })()}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const features = [
  [
    'Free and open source',
    'The whole app is free, and its code is public on GitHub. Read it, change it, or help build it.'
  ],
  [
    'Your own AI plan',
    'Forge works with Claude and ChatGPT (Codex) through your own setup or API key. No second AI subscription.'
  ],
  [
    'Real code you own',
    'Each site is an ordinary project folder on your computer. Move it, copy it, host it anywhere.'
  ],
  [
    'Point at it',
    'Click any part of the preview, or draw on it, and say what to change. “Make this bigger” is enough.'
  ],
  [
    'Every change is kept',
    'Each request is saved as a version in your own words. Try an older one, and restore it if you prefer it.'
  ],
  [
    'Shops, payments and data',
    'Connectors add real services: sell with Cashiar, take payments with Paystack or Stripe, save data, files and visitor accounts with Neon.'
  ],
  [
    'Save to GitHub',
    'Back your project up to GitHub in one step, or open a project you already have there.'
  ],
  [
    'Keys stay private',
    'Passwords and API keys live in a private file on your computer and are never published into the page.'
  ],
  [
    'Notes for the AI',
    'Write down your brand, tone and house rules once. Forge reads them before every request.'
  ]
]

function Features() {
  return (
    <section id="features" className="scroll-mt-16 px-5 pt-36 sm:px-8 sm:pt-48">
      <div className="mx-auto max-w-6xl">
        <h2
          data-reveal
          className="max-w-xl text-4xl leading-[1.1] font-light tracking-[-0.03em] text-balance sm:text-5xl"
        >
          The parts that usually need a developer
        </h2>
        <div
          className="spotlight-grid mt-14 grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-3"
          onPointerMove={trackPointer}
        >
          {features.map(([title, body], i) => (
            <div
              key={title}
              data-reveal
              style={{ '--d': `${(i % 3) * 90}ms` } as React.CSSProperties}
              className="spotlight border-r border-b border-line p-7 sm:p-8"
            >
              <h3 className="font-medium">{title}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-muted text-pretty">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Statement() {
  return (
    <section className="px-5 pt-36 sm:px-8 sm:pt-48">
      <div className="mx-auto max-w-6xl">
        <p data-reveal className="text-[13px] text-faint">
          What you see is what you publish
        </p>
        <h2 className="mt-5 text-5xl leading-[1] font-light tracking-[-0.045em] sm:text-7xl lg:text-[112px]">
          <span data-reveal className="block">
            Your site.
          </span>
          <span
            data-reveal
            style={{ '--d': '140ms' } as React.CSSProperties}
            className="block text-muted"
          >
            Real code.
          </span>
          <span
            data-reveal
            style={{ '--d': '280ms' } as React.CSSProperties}
            className="block text-faint"
          >
            On your computer.
          </span>
        </h2>
        <p
          data-reveal
          style={{ '--d': '400ms' } as React.CSSProperties}
          className="mt-10 max-w-[48ch] text-lg leading-relaxed text-muted text-pretty"
        >
          There’s no mockup to hand over and rebuild later. The page in the preview is the page that
          goes live.
        </p>
      </div>
    </section>
  )
}

// One endlessly scrolling row of live example sites. Rendered twice so the loop has no seam.
function MarqueeRow({
  sites,
  reverse = false
}: {
  sites: (() => React.JSX.Element)[]
  reverse?: boolean
}) {
  return (
    <div className="marquee group">
      <div className={`marquee__track ${reverse ? 'marquee__track--reverse' : ''}`}>
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 gap-3 pr-3" aria-hidden={copy === 1 || undefined}>
            {sites.map((Site, i) => (
              <li key={i} className="w-[340px] shrink-0 sm:w-[520px]">
                <Site />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

function Gallery() {
  return (
    <section className="pt-36 sm:pt-48">
      <div className="px-5 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6">
          <h2
            data-reveal
            className="max-w-lg text-4xl leading-[1.1] font-light tracking-[-0.03em] text-balance sm:text-5xl"
          >
            Sites you could finish this weekend
          </h2>
          <p
            data-reveal
            style={{ '--d': '120ms' } as React.CSSProperties}
            className="max-w-[36ch] text-muted text-pretty"
          >
            Each one starts as a short description and is shaped in conversation.
          </p>
        </div>
      </div>
      <div
        data-reveal
        style={{ '--d': '200ms' } as React.CSSProperties}
        className="mt-14 space-y-3"
      >
        <MarqueeRow sites={miniSitesTop} />
        <MarqueeRow sites={miniSitesBottom} reverse />
      </div>
    </section>
  )
}

const appIncludes = [
  'Every feature, with unlimited projects',
  'Mac, Windows and Linux',
  'Runs on your own Claude or ChatGPT plan or API key: no AI fees from Forge',
  'Open-source code you can read and change'
]

const hostingPlans = [
  {
    name: 'Hosting',
    price: '$0',
    note: 'per month',
    items: [
      'Publish 1 site to a free Forge address',
      'Visitor analytics',
      'Server code up to 3 MB per site',
      '100,000 server requests a month',
      'Never charged: over the limit, server code pauses until next month'
    ]
  },
  {
    name: 'Hosting Pro',
    price: '$9',
    note: 'per month',
    items: [
      'Everything in Hosting',
      'Host up to 3 sites. Each additional site is $3 a month',
      '2 custom domains, like www.bakery.com, with https set up for you',
      'Server code up to 10 MB, for bigger apps',
      '2 million server requests a month, 20 times more',
      'Extra use at $1 per million requests, with a spending limit you choose',
      'Cancel any time'
    ]
  }
]

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3 text-[15px] text-muted">
      {items.map((it) => (
        <li key={it} className="flex gap-3">
          <span aria-hidden="true" className="mt-2.5 h-px w-3 shrink-0 bg-faint" />
          {it}
        </li>
      ))}
    </ul>
  )
}

function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-16 px-5 pt-36 sm:px-8 sm:pt-48">
      <div className="mx-auto max-w-6xl">
        <h2
          data-reveal
          className="max-w-2xl text-4xl leading-[1.1] font-light tracking-[-0.03em] text-balance sm:text-5xl"
        >
          Forge is free. Hosting is up to you.
        </h2>

        <div
          data-reveal
          style={{ '--d': '120ms' } as React.CSSProperties}
          className="mt-14 grid gap-10 rounded-xl border border-line bg-ink-2 p-8 sm:p-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <h3 className="font-medium">The Forge app</h3>
            <p className="mt-6 flex items-baseline gap-2">
              <span className="text-5xl font-light tracking-tight tabular-nums">$0</span>
              <span className="text-sm text-faint">free and open source</span>
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <DownloadButton size="sm" />
              <a
                href={SOURCE_URL}
                className="text-sm text-muted underline decoration-line underline-offset-4 transition-colors hover:text-paper"
              >
                View the source
              </a>
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7 lg:pt-1">
            <Bullets items={appIncludes} />
          </div>
        </div>

        <div data-reveal className="mt-20 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[13px] text-faint">Optional</p>
            <h3 className="mt-3 text-2xl font-normal tracking-tight text-balance">
              Put your site online with Forge
            </h3>
            <p className="mt-4 max-w-[44ch] leading-relaxed text-muted text-pretty">
              Skip this if you already have a host: your site is ordinary code and runs anywhere. If
              you’d rather not set anything up, Forge can publish it for you. Plain pages and files
              are always free; only server code counts toward the monthly requests, and Forge emails
              you before you reach them. Prices are in USD.
            </p>
            <p className="mt-4 max-w-[44ch] leading-relaxed text-muted text-pretty">
              These plans are for hosting only. The AI isn’t part of them: it runs on your own
              Claude or ChatGPT plan, or your own API key, and they bill you for it.
            </p>
          </div>
          <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:col-span-7">
            {hostingPlans.map((p) => (
              <div key={p.name} className="flex flex-col bg-ink p-8">
                <h4 className="font-medium">{p.name}</h4>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className="text-4xl font-light tracking-tight tabular-nums">{p.price}</span>
                  <span className="text-sm text-faint">{p.note}</span>
                </p>
                <div className="mt-8">
                  <Bullets items={p.items} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const faqs = [
  [
    'Is Forge really free?',
    'Yes. Forge is free and open source, for Mac, Windows and Linux. The AI runs on the Claude or ChatGPT plan you already have. Forge hosting is an optional extra for when you want your site online without setting it up yourself.'
  ],
  [
    'Do I need to know how to code?',
    'No. You describe changes in plain words and Forge does the rest. The code is there if you’re curious, but you never have to touch it.'
  ],
  [
    'What do I need to run Forge?',
    'A Mac and a Claude or ChatGPT account. During setup Forge installs everything else it needs, including the AI tools, and walks you through signing in.'
  ],
  [
    'Does Forge charge for the AI?',
    'No. The AI runs on your own Claude or ChatGPT plan, so your limits are that plan’s limits. Forge shows how much you have left.'
  ],
  [
    'Who owns the website?',
    'You do. Every project is a folder of ordinary code on your computer. Save it to GitHub, host it with Forge, or host it anywhere else.'
  ],
  [
    'Can my site take payments or have accounts?',
    'Yes. Add a connector: Paystack or Stripe for payments, Cashiar for selling products and bookings, and Neon for saving data, photos and files, and for visitor accounts.'
  ],
  [
    'Can I open a project I already have?',
    'Yes. Open any project from GitHub and Forge works out how to run it, then shows it in the preview like any other site.'
  ]
]

function Faq() {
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

function FinalCta() {
  return (
    <section id="download" className="scroll-mt-16 px-5 py-36 sm:px-8 sm:py-48">
      <div data-reveal className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <img src="/logo.png" alt="" width={48} height={48} className="size-12" />
        <h2 className="mt-8 text-4xl leading-[1.1] font-light tracking-[-0.03em] text-balance sm:text-6xl">
          Start with one sentence
        </h2>
        <p className="mt-5 max-w-[44ch] text-lg text-muted text-pretty">
          Tell Forge what your business does. You’ll have a first version on screen in a few
          minutes.
        </p>
        <div className="mt-9">
          <DownloadButton />
        </div>
        <OtherPlatforms className="mt-5" />
        <p className="mt-8 max-w-[52ch] text-[13px] text-faint text-pretty">
          Windows installers aren’t signed yet, so Windows may warn you the first time: choose More info, then Run
          anyway.{' '}
          <a href="/code-signing" className="text-muted underline underline-offset-4 hover:text-paper">
            Code signing policy
          </a>
        </p>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-line px-5 py-14 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <a href="/" className="flex items-center gap-2.5">
            <img src="/logo.png" alt="" width={20} height={20} className="size-5" />
            <span className="font-semibold tracking-tight">Forge</span>
          </a>
          <p className="mt-3 max-w-[34ch] text-sm text-faint">
            Free, open-source website building by conversation.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-16 gap-y-3 text-sm">
          <a href="#features" className="text-muted transition-colors hover:text-paper">
            Features
          </a>
          <a href="#pricing" className="text-muted transition-colors hover:text-paper">
            Pricing
          </a>
          <a href="#faq" className="text-muted transition-colors hover:text-paper">
            Questions
          </a>
          <a href={DOWNLOAD_URL} className="text-muted transition-colors hover:text-paper">
            Download
          </a>
          <a href={SOURCE_URL} className="text-muted transition-colors hover:text-paper">
            GitHub
          </a>
          <a href="/changelog" className="text-muted transition-colors hover:text-paper">
            Changelog
          </a>
          <a href="/privacy" className="text-muted transition-colors hover:text-paper">
            Privacy
          </a>
          <a href="/code-signing" className="text-muted transition-colors hover:text-paper">
            Code signing
          </a>
        </div>
      </div>
      <p className="mx-auto mt-14 max-w-6xl text-[13px] text-faint">
        © {new Date().getFullYear()} Forge
      </p>
    </footer>
  )
}
