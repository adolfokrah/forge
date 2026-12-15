import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import { cn } from '@renderer/lib/cn'

/** An icon in a small rounded tile: a page's (large) or a setting's (small). */
export function IconTile({
  icon: TileIcon,
  size = 'sm',
  className
}: {
  icon: PhosphorIcon
  size?: 'sm' | 'lg'
  className?: string
}): React.JSX.Element {
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center border border-line-strong bg-ink-3 text-paper',
        size === 'lg'
          ? 'size-12 rounded-[14px] [&_svg]:size-[22px]'
          : 'size-8 rounded-[9px] [&_svg]:size-4',
        className
      )}
    >
      <TileIcon />
    </span>
  )
}
