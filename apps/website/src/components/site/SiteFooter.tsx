import { FOOTER_LINKS } from '../../content/site'
import { useOs } from '../../hooks/useOs'
import { installHref } from '../../lib/install-links'

/** The footer on every page. */
export function SiteFooter(): React.JSX.Element {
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
