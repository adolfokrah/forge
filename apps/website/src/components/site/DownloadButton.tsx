import { useId } from 'react'
import { useMenu } from '../../hooks/useMenu'
import { useOs } from '../../hooks/useOs'
import { installHref } from '../../lib/install-links'
import { OS_LABEL } from '../../lib/os'
import { DownloadIcon } from '../icons/DownloadIcon'
import { OS_ICON } from '../icons/os-icons'
import { DownloadMenu } from './DownloadMenu'

/**
 * Offers Forge for the visitor's computer. On phones (or before the page has loaded)
 * it says "Download Forge" and leads to the homepage's download section to pick one.
 * Leads to /install, which starts the download and shows the steps.
 * An arrow beside it lists every other installer.
 */
export function DownloadButton({ size = 'md' }: { size?: 'sm' | 'md' }): React.JSX.Element {
  const os = useOs()
  const dd = useMenu<HTMLDivElement>()
  const menuId = useId()
  const Icon = os ? OS_ICON[os] : DownloadIcon
  const sm = size === 'sm'
  const height = sm ? 'h-9 text-[13px]' : 'h-11 text-[15px]'
  const base =
    'inline-flex items-center bg-paper font-medium text-ink transition-colors duration-200 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

  return (
    <div ref={dd.ref} className="inline-flex">
      <a
        href={os ? installHref(os) : '/#download'}
        className={`${base} gap-2 whitespace-nowrap ${height} ${sm ? 'px-3.5' : 'px-5'} rounded-l-lg`}
      >
        <Icon className={sm ? 'size-3.5' : 'size-4'} />
        {os ? (
          <span>
            Download<span className={sm ? 'max-sm:hidden' : ''}> for {OS_LABEL[os]}</span>
          </span>
        ) : (
          'Download Forgeai'
        )}
      </a>
      <button
        ref={dd.buttonRef}
        type="button"
        aria-label="Other systems"
        aria-haspopup="menu"
        aria-expanded={dd.open}
        aria-controls={dd.open ? menuId : undefined}
        onClick={dd.toggle}
        className={`${base} ${height} ${sm ? 'w-8' : 'w-10'} justify-center rounded-r-lg border-l border-ink/15`}
      >
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
          className={`size-3 transition-transform duration-200 ${dd.open ? 'rotate-180' : ''}`}
        >
          <path d="m3 4.5 3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {dd.open && (
        <DownloadMenu
          id={menuId}
          anchor={dd.ref}
          ref={dd.menuRef}
          current={os ? `${os}:default` : null}
          onPick={dd.close}
        />
      )}
    </div>
  )
}
