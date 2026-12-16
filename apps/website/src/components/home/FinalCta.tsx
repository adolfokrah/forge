import { DownloadButton } from '../site/DownloadButton'
import { OtherPlatforms } from '../site/OtherPlatforms'

/** The closing call to download, with the Windows signing note. */
export function FinalCta(): React.JSX.Element {
  return (
    <section id="download" className="scroll-mt-16 px-5 py-36 sm:px-8 sm:py-48">
      <div data-reveal className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <img src="/logo.png" alt="" width={48} height={48} className="size-12" />
        <h2 className="mt-8 text-4xl leading-[1.1] font-light tracking-[-0.03em] text-balance sm:text-6xl">
          Start with one sentence
        </h2>
        <p className="mt-5 max-w-[44ch] text-lg text-muted text-pretty">
          Tell Forge your idea: a website, an app, a video. You’ll have a first version on screen in
          a few minutes.
        </p>
        <div className="mt-9">
          <DownloadButton />
        </div>
        <OtherPlatforms className="mt-5" />
        <p className="mt-8 max-w-[52ch] text-[13px] text-faint text-pretty">
          Windows installers aren’t signed yet, so Windows may warn you the first time: choose More
          info, then Run anyway.{' '}
          <a
            href="/code-signing"
            className="text-muted underline underline-offset-4 hover:text-paper"
          >
            Code signing policy
          </a>
        </p>
      </div>
    </section>
  )
}
