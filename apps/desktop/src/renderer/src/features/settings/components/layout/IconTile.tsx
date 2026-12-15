import type { LucideIcon } from 'lucide-react'
import { cn } from '@renderer/lib/cn'

/** An icon in a small rounded tile: a page's (large) or a setting's (small). */
export function IconTile({
  icon: TileIcon,
  size = 'sm',
  className
}: {
  icon: LucideIcon
  size?: 'sm' | 'lg'
  className?: string
}): React.JSX.Element {
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center border border-line-strong bg-linear-to-b from-ink-3 to-ink-2 text-paper shadow-[inset_0_1px_0_color-mix(in_srgb,var(--paper)_8%,transparent)]',
        size === 'lg'
          ? 'size-12 rounded-[14px] [&_svg]:size-[22px]'
          : 'size-8 rounded-[9px] [&_svg]:size-4',
        className
      )}
    >
      <TileIcon strokeWidth={1.7} />
    </span>
  )
}
