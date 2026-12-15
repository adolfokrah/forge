import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import type { IconName } from '@renderer/lib/icons'

/** The 26px icon tile at the start of a menu row (frames: .ic2). */
export function MenuTile({
  icon,
  primary
}: {
  icon: IconName
  primary?: boolean
}): React.JSX.Element {
  return (
    <span
      className={cn(
        'grid size-[26px] flex-none place-items-center rounded-[7px] border border-line bg-ink-3',
        primary && 'border-transparent bg-paper'
      )}
    >
      <Icon name={icon} className={cn('size-[14px]', primary ? 'text-ink' : 'text-paper')} />
    </span>
  )
}
