import { useDownload } from '../../hooks/useDownload'
import { fileUrl } from '../../lib/install-links'
import { OS_LABEL, type Os } from '../../lib/os'
import { d } from '../../lib/style'
import { SystemSwitch } from './SystemSwitch'

/** The install page's opening: download status, title, lead and the system switch. */
export function InstallIntro({
  os,
  started,
  title,
  lead,
  onPickOs
}: {
  os: Os
  started: boolean
  title: string
  lead: string
  /** Shows another system's steps (from the switch). */
  onPickOs: (os: Os) => void
}): React.JSX.Element {
  const { startDownload } = useDownload()
  return (
    <section className="pt-16 text-center sm:pt-24">
      {started ? (
        <span className="blur-in inline-flex items-center gap-2.5 rounded-full border border-line bg-ink-2 py-1.5 pr-3.5 pl-2 text-[13px] text-muted">
          <i className="grid size-5 place-items-center rounded-full bg-brand/15 text-xs not-italic text-brand">
            ↓
          </i>
          Your download has started
        </span>
      ) : (
        <a
          href={fileUrl(os)}
          onClick={(e) => {
            e.preventDefault()
            startDownload(fileUrl(os))
          }}
          className="blur-in inline-flex items-center gap-2.5 rounded-full border border-line bg-ink-2 py-1.5 pr-3.5 pl-2 text-[13px] text-muted transition-colors hover:border-faint hover:text-paper"
        >
          <i className="grid size-5 place-items-center rounded-full bg-brand/15 text-xs not-italic text-brand">
            ↓
          </i>
          Download ForgeAi for {OS_LABEL[os]}
        </a>
      )}
      <h1
        className="blur-in mt-5 text-[44px] leading-none font-light tracking-[-0.045em] text-balance sm:text-6xl lg:text-[72px]"
        style={d(100)}
      >
        {title}
      </h1>
      <p
        className="blur-in mx-auto mt-4 max-w-[48ch] text-lg text-muted text-pretty"
        style={d(220)}
      >
        {lead}
      </p>

      {/* Switch between systems without downloading anything */}
      <SystemSwitch os={os} onPick={onPickOs} />
    </section>
  )
}
