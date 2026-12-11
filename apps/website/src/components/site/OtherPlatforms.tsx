import { useOs } from '../../hooks/useOs'
import { installHref } from '../../lib/install-links'
import { ALL_OS, OS_LABEL } from '../../lib/os'
import { AppleIcon } from '../icons/AppleIcon'
import { OS_ICON } from '../icons/os-icons'

/** The systems the main button doesn't cover, each a direct way in. */
export function OtherPlatforms({ className = '' }: { className?: string }): React.JSX.Element {
  const os = useOs()
  const others = ALL_OS.filter((o) => o !== os)
  const link = 'inline-flex items-center gap-1.5 text-muted transition-colors hover:text-paper'
  return (
    <p
      className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] text-faint ${className}`}
    >
      <span>{os ? 'Also free for' : 'Free for'}</span>
      {others.map((o) => {
        const Icon = OS_ICON[o]
        return (
          <a key={o} href={installHref(o)} className={link}>
            <Icon className="size-3.5" />
            {OS_LABEL[o]}
          </a>
        )
      })}
      <a href={installHref('mac', 'intel')} className={link}>
        <AppleIcon className="size-3.5" />
        Intel Mac
      </a>
    </p>
  )
}
