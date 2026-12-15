import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from '@renderer/components/ui/item'
import { cn } from '@renderer/lib/cn'
import { ROW, ROW_DESC, ROW_TITLE } from '../../lib/classes'
import { IconTile } from './IconTile'

/** One setting: its icon, name and what it does at the left, its control at the right. */
export function SettingRow({
  title,
  description,
  icon,
  className,
  children
}: {
  title: string
  description?: React.ReactNode
  icon?: PhosphorIcon
  className?: string
  children?: React.ReactNode
}): React.JSX.Element {
  return (
    <Item role="listitem" className={cn(ROW, className)}>
      {icon && (
        <ItemMedia className="self-center">
          <IconTile icon={icon} />
        </ItemMedia>
      )}
      <ItemContent className="min-w-0 gap-0">
        <ItemTitle className={ROW_TITLE}>{title}</ItemTitle>
        {description && <ItemDescription className={ROW_DESC}>{description}</ItemDescription>}
      </ItemContent>
      {children && <ItemActions className="shrink-0 gap-3">{children}</ItemActions>}
    </Item>
  )
}
