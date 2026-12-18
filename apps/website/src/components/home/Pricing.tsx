import { appIncludes, hostingPlans } from '../../content/home'
import { SOURCE_URL } from '../../content/site'
import { DownloadButton } from '../site/DownloadButton'
import { Bullets } from './Bullets'

/** The free app, and the optional hosting plans. */
export function Pricing(): React.JSX.Element {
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
              <span className="text-sm text-faint">free, source on GitHub</span>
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
              These plans are for hosting only. You can use your Claude, ChatGPT, DeepSeek or Gemini
              plan or API key, or choose from OpenCode’s models, including free options. Provider
              limits or costs may apply.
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
