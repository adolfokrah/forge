import { BlurWords } from '../BlurWords'
import { HeroObject } from '../HeroObject'
import { DownloadButton } from '../site/DownloadButton'
import { OtherPlatforms } from '../site/OtherPlatforms'
import { AppMock } from '../app-mock/AppMock'

/** The homepage opening: headline, download button, the block tower and the app video. */
export function Hero(): React.JSX.Element {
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
            <BlurWords text="Vibe code apps the right way." />
          </h1>

          <p
            className="blur-in mt-6 max-w-[46ch] text-lg leading-relaxed text-muted text-pretty"
            style={{ '--d': '520ms' } as React.CSSProperties}
          >
            Build websites, mobile apps, desktop apps and designs, or edit videos. Describe what you
            want to make or change and Forge builds it. No coding experience needed.
          </p>

          <p
            className="blur-in mt-5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-sm text-faint lg:justify-start"
            style={{ '--d': '640ms' } as React.CSSProperties}
          >
            Your AI plans, or OpenCode:
            <span className="inline-flex items-center gap-1.5 text-paper">
              <img src="/ai/opencode-tile.svg" alt="" width={16} height={16} className="size-4 rounded-sm" />
              OpenCode,
            </span>
            <span className="inline-flex items-center gap-1.5 text-paper">
              <img src="/claude.svg" alt="" width={16} height={16} className="size-4" />
              Claude,
            </span>
            <span className="inline-flex items-center gap-1.5 text-paper">
              <img src="/openai.svg" alt="" width={16} height={16} className="size-4" />
              ChatGPT,
            </span>
            <span className="inline-flex items-center gap-1.5 text-paper">
              <img src="/deepseek.svg" alt="" width={16} height={16} className="size-4" />
              DeepSeek,
            </span>
            <span className="inline-flex items-center gap-1.5 text-paper">
              <img src="/gemini.svg" alt="" width={16} height={16} className="size-4" />
              Gemini,
            </span>
            <span className="inline-flex items-center gap-1.5 text-paper">
              <img src="/grok.svg" alt="" width={16} height={16} className="size-4" />
              Grok
            </span>
            or
            <span className="inline-flex items-center gap-1.5 text-paper">
              <img src="/muse.svg" alt="" width={16} height={16} className="size-4" />
              Muse
            </span>
          </p>

          <div className="blur-in mt-9" style={{ '--d': '760ms' } as React.CSSProperties}>
            <DownloadButton />
          </div>
          <div className="blur-in" style={{ '--d': '840ms' } as React.CSSProperties}>
            <OtherPlatforms className="mt-5 lg:justify-start" />
          </div>
        </div>

        <div className="blur-in hidden lg:block" style={{ '--d': '300ms' } as React.CSSProperties}>
          <HeroObject />
        </div>
      </div>

      <div className="mx-auto mt-20 max-w-6xl px-5 sm:px-8 xl:px-0">
        <div className="blur-in" style={{ '--d': '1000ms' } as React.CSSProperties}>
          <AppMock />
        </div>
      </div>
    </section>
  )
}
