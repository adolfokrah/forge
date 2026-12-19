import { NAV, SOURCE_URL } from '../../content/site'
import { GitHubIcon } from '../icons/GitHubIcon'
import { DownloadButton } from './DownloadButton'

/** The top bar on every page; `current` marks the page it's on. */
export function SiteNav({ current }: { current?: string }): React.JSX.Element {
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
            aria-label="Forge on GitHub"
            className="inline-flex size-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-ink-3 hover:text-paper sm:size-auto sm:gap-2 sm:px-2.5 sm:py-2 sm:text-sm"
          >
            <GitHubIcon />
          </a>
          <DownloadButton size="sm" menu={false} />
        </div>
      </nav>
    </header>
  )
}
