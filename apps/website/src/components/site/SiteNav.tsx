import { NAV, SOURCE_URL } from '../../content/site'
import { useGitHubStars } from '../../hooks/useGitHubStars'
import { formatStars } from '../../lib/github-stars'
import { GitHubIcon } from '../icons/GitHubIcon'
import { DownloadButton } from './DownloadButton'

/** The top bar on every page; `current` marks the page it's on. */
export function SiteNav({ current }: { current?: string }): React.JSX.Element {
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
