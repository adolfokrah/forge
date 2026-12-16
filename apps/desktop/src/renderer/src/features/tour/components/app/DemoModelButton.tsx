import { CaretDown as ChevronDown } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { SELECT } from '@renderer/features/chat/lib/classes'
import { AGENT_TILE } from '@renderer/features/setup/lib/tiles'
import { cn } from '@renderer/lib/cn'

/** The chat box's model button, as the app draws it: "Opus 5.5 · Medium". */
export function DemoModelButton(): React.JSX.Element {
  return (
    <Button variant="ghost" tabIndex={-1} className={cn(SELECT, 'min-w-0 shrink')}>
      <img src={AGENT_TILE.claude} alt="" className="size-[15px] shrink-0 rounded-[4px]" />
      <span className="truncate">
        Opus 5.5<span className="text-text-faint"> · Medium</span>
      </span>
      <ChevronDown className="size-[10px] text-text-faint" />
    </Button>
  )
}
