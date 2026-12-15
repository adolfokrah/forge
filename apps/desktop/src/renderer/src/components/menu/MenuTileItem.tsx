import { DropdownMenuItem } from '@renderer/components/ui/dropdown-menu'
import { cn } from '@renderer/lib/cn'
import { MenuTile } from './MenuTile'
import type { IconName } from '@renderer/lib/icons'

/**
 * A row in the pane's Save and Publish menus (frames split-github, split-publish: .dd .o):
 * a 26px icon tile, a title with a line under it, and something at the end (a badge, a
 * shortcut, an arrow). The primary row is filled, its tile paper.
 */
export function MenuTileItem({
  icon,
  title,
  description,
  primary = false,
  quiet = false,
  disabled,
  trailing,
  onSelect
}: {
  icon: IconName
  title: string
  description?: string
  primary?: boolean
  /** Muted title: a step people rarely want (Take offline). */
  quiet?: boolean
  disabled?: boolean
  trailing?: React.ReactNode
  onSelect: (e: Event) => void
}): React.JSX.Element {
  return (
    <DropdownMenuItem
      disabled={disabled}
      className={cn('gap-[10px] px-2 py-[7px]', primary && 'bg-ink-3')}
      onSelect={onSelect}
    >
      <MenuTile icon={icon} primary={primary} />
      <span className="min-w-0 flex-1">
        <b className={cn('block truncate text-[14px] font-medium', quiet && 'text-text-muted')}>
          {title}
        </b>
        {description && (
          <small className="block text-[12.5px] leading-[1.45] text-text-faint">
            {description}
          </small>
        )}
      </span>
      {trailing}
    </DropdownMenuItem>
  )
}
