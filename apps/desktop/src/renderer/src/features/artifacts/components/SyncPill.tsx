import {
  CaretDown as ChevronDown,
  CloudArrowDown as CloudDownload,
  CloudArrowUp as CloudUpload
} from '@phosphor-icons/react'
import { Badge } from '@renderer/components/ui/badge'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { TOP_BUTTON } from '../lib/classes'
import type { SyncAction } from '../types'
import type { IconName } from '@renderer/lib/icons'

/** A menu row: what it does, and what that means in small print. */
const ROW = 'items-start [&_svg]:mt-0.5'

/**
 * The site style or the components, synced either way: from the site onto the board, or
 * from the board into the site. Shows how many board changes aren't on the site yet.
 */
export function SyncPill({
  testId,
  icon,
  on,
  label,
  changes,
  changesTitle,
  pull,
  push
}: {
  testId: string
  icon: IconName
  on: boolean
  label: string
  changes: number
  changesTitle: string
  pull: SyncAction
  push: SyncAction | null
}): React.JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          data-testid={testId}
          className={cn(TOP_BUTTON, on && '[&_.icon]:text-brand')}
          title={changes ? `Not on the site yet:\n${changesTitle}` : undefined}
        >
          <Icon name={icon} size={14} />
          {label}
          {changes > 0 && (
            <Badge data-testid="sync-count" className="px-1.5">
              {changes}
            </Badge>
          )}
          <ChevronDown className="size-2.5! text-text-faint!" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-[300px]" data-testid="sync-menu">
        <DropdownMenuItem className={ROW} onSelect={pull.run}>
          <CloudDownload />
          <span className="flex flex-col gap-0.5">
            {pull.label}
            <small className="text-[12.5px] leading-[1.45] text-text-faint">{pull.detail}</small>
          </span>
        </DropdownMenuItem>
        {push && (
          <DropdownMenuItem className={ROW} disabled={push.disabled} onSelect={push.run}>
            <CloudUpload />
            <span className="flex flex-col gap-0.5">
              {push.label}
              <small className="text-[12.5px] leading-[1.45] text-text-faint">{push.detail}</small>
            </span>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
