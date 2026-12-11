import { useOs } from '../../hooks/useOs'
import { installHref } from '../../lib/install-links'
import { OS_LABEL } from '../../lib/os'
import { DownloadIcon } from '../icons/DownloadIcon'
import { OS_ICON } from '../icons/os-icons'

/**
 * Offers Forge for the visitor's computer. On phones (or before the page has loaded)
 * it says "Download Forge" and leads to the homepage's download section to pick one.
 * Leads to /install, which starts the download and shows the steps.
 */
export function DownloadButton({ size = 'md' }: { size?: 'sm' | 'md' }): React.JSX.Element {
  const os = useOs()
  const Icon = os ? OS_ICON[os] : DownloadIcon
  const pad = size === 'sm' ? 'h-9 px-3.5 text-[13px]' : 'h-11 px-5 text-[15px]'
  return (
    <a
      href={os ? installHref(os) : '/#download'}
      className={`inline-flex items-center gap-2 rounded-lg bg-paper font-medium text-ink transition-colors duration-200 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${pad}`}
    >
      <Icon className={size === 'sm' ? 'size-3.5' : 'size-4'} />
      {os ? `Download for ${OS_LABEL[os]}` : 'Download Forge'}
    </a>
  )
}
