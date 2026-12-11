import { SOURCE_URL } from '../../content/site'
import { GitHubIcon } from '../icons/GitHubIcon'
import { DownloadButton } from './DownloadButton'

/** The closing panel used at the end of the About and other pages. */
export function ClosingPanel(): React.JSX.Element {
  return (
    <section className="mt-28 flex flex-col gap-8 rounded-xl border border-line bg-ink-2 p-8 sm:p-14 md:flex-row md:items-end md:justify-between md:gap-10">
      <div>
        <h2 className="max-w-[17ch] text-4xl leading-[1.08] font-light tracking-[-0.035em] text-balance sm:text-[44px]">
          Bring the first sentence. Leave with a place to start.
        </h2>
        <p className="mt-3.5 text-[13px] text-faint">
          Free and open source for Mac, Windows and Linux.
        </p>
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
