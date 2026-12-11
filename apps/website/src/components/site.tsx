// Pieces every page shares: the top bar, the footer and the download buttons.
// Download buttons lead to /install, which starts the download and shows the steps.
import { AppleIcon, LinuxIcon, WindowsIcon } from './OsIcons'
import { formatStars, useGitHubStars } from '../lib/github-stars'
import { OS_LABEL, useOs, type Os } from '../lib/os'

export const SOURCE_URL = 'https://github.com/adolfokrah/forge'

export const OS_ICON: Record<Os, typeof AppleIcon> = {
  mac: AppleIcon,
  windows: WindowsIcon,
  linux: LinuxIcon
}

export const ALL_OS: Os[] = ['mac', 'windows', 'linux']

/** Which installer: the default for each system, or the Intel Mac / Debian alternatives. */
export type InstallFile = 'default' | 'intel' | 'deb'

/** The install page for a system; `start` also starts the download when it opens. */
export function installHref(os: Os, file: InstallFile = 'default', start = true) {
  const q = new URLSearchParams({ os })
  if (file !== 'default') q.set('file', file)
  if (start) q.set('download', '1')
  return `/install?${q}`
}

export function GitHubIcon({ className = 'size-[18px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  )
}

export function DownloadIcon({ className = 'size-4' }: { className?: string }) {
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

// Offers Forge for the visitor's computer. On phones (or before the page has loaded)
// it says "Download Forge" and leads to the homepage's download section to pick one.
export function DownloadButton({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const os = useOs()
  const Icon = os ? OS_ICON[os] : DownloadIcon
  const pad = size === 'sm' ? 'h-9 px-3.5 text-[13px]' : 'h-11 px-5 text-[15px]'
  return (
    <a
      href={os ? installHref(os) : '/#download'}
      className={`inline-flex items-center gap-2 rounded-lg bg-paper font-medium text-ink transition-colors duration-200 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${pad}`}
    >
      <Icon className={size === 'sm' ? 'size-3.5' : 'size-4'} />
      {os ? `Download for ${OS_LABEL[os]}` : 'Download Forge'}
    </a>
  )
}

// The systems the main button doesn't cover, each a direct way in.
export function OtherPlatforms({ className = '' }: { className?: string }) {
  const os = useOs()
  const others = ALL_OS.filter((o) => o !== os)
  const link = 'inline-flex items-center gap-1.5 text-muted transition-colors hover:text-paper'
  return (
    <p
      className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] text-faint ${className}`}
    >
      <span>{os ? 'Also free for' : 'Free for'}</span>
      {others.map((o) => {
        const Icon = OS_ICON[o]
        return (
          <a key={o} href={installHref(o)} className={link}>
            <Icon className="size-3.5" />
            {OS_LABEL[o]}
          </a>
        )
      })}
      <a href={installHref('mac', 'intel')} className={link}>
        <AppleIcon className="size-3.5" />
        Intel Mac
      </a>
    </p>
  )
}

const NAV = [
  { href: '/#features', label: 'Features' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/about', label: 'About' }
]

export function SiteNav({ current }: { current?: string }) {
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
            {NAV.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  aria-current={current === n.href ? 'page' : undefined}
                  className={`transition-colors hover:text-paper ${current === n.href ? 'text-paper' : ''}`}
                >
                  {n.label}
                </a>
              </li>
            ))}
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

const FOOTER_LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
  { href: 'download', label: 'Download' },
  { href: SOURCE_URL, label: 'GitHub' },
  { href: '/changelog', label: 'Changelog' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/code-signing', label: 'Code signing' }
]

export function SiteFooter() {
  // "Download" starts Forge for this computer and opens the install steps, like the buttons.
  const os = useOs()
  const downloadHref = os ? installHref(os) : '/#download'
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
          {FOOTER_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href === 'download' ? downloadHref : l.href}
              className="text-muted transition-colors hover:text-paper"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>
      <p className="mx-auto mt-14 max-w-6xl text-[13px] text-faint">
        © {new Date().getFullYear()} Forge
      </p>
    </footer>
  )
}

/** The closing panel used at the end of the About and other pages. */
export function ClosingPanel() {
  return (
    <section className="mt-28 flex flex-col gap-8 rounded-xl border border-line bg-ink-2 p-8 sm:p-14 md:flex-row md:items-end md:justify-between md:gap-10">
      <div>
        <h2 className="max-w-[17ch] text-4xl leading-[1.08] font-light tracking-[-0.035em] text-balance sm:text-[44px]">
          Bring the first sentence. Leave with a place to start.
        </h2>
        <p className="mt-3.5 text-[13px] text-faint">Free and open source for Mac, Windows and Linux.</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-3">
        <DownloadButton />
        <a
          href={SOURCE_URL}
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-line px-[18px] text-[15px] text-paper transition-colors hover:border-faint hover:bg-ink-3"
        >
          <GitHubIcon />
          Star on GitHub
        </a>
      </div>
    </section>
  )
}
