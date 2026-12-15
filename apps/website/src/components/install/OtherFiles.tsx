import { FILES } from '../../content/install-files'
import { useDownload } from '../../hooks/useDownload'
import { fileUrl, windowsStore } from '../../lib/install-links'
import { OS_ICON } from '../icons/os-icons'

/** "Download didn't start?": every installer, each a direct download. */
export function OtherFiles({ help }: { help: string }): React.JSX.Element {
  const { startDownload } = useDownload()
  return (
    <section className="mt-16 grid gap-8 border-t border-line pt-10 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
      <div>
        <h2 className="text-[32px] leading-tight font-light tracking-[-0.03em] sm:text-4xl">
          Download didn’t start?
        </h2>
        <p className="mt-2 max-w-[44ch] text-[15px] text-muted text-pretty">{help}</p>
      </div>
      <div className="flex flex-wrap content-start gap-2.5">
        {FILES.map((f) => {
          const Icon = OS_ICON[f.os]
          // The Store listing is a page to open, not a file to download.
          const store = windowsStore(f.os, f.file)
          return (
            <a
              key={f.detail}
              href={fileUrl(f.os, f.file)}
              onClick={(e) => {
                if (store) return
                e.preventDefault()
                startDownload(fileUrl(f.os, f.file))
              }}
              className="flex items-center gap-2.5 rounded-[10px] border border-line bg-ink-2 px-4 py-3 text-sm transition-colors hover:border-faint"
            >
              <Icon className="size-4" />
              <span>
                {f.name}
                <small className="block text-xs leading-tight text-faint">{f.detail}</small>
              </span>
            </a>
          )
        })}
      </div>
    </section>
  )
}
