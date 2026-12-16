import { CaretDown as ChevronDown } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import { SELECT } from '@renderer/features/chat/lib/classes'
import { cn } from '@renderer/lib/cn'

/** The chat box's permissions button, as the app draws it: "Always ask". */
export function DemoPermissionsButton(): React.JSX.Element {
  return (
    <Button variant="ghost" tabIndex={-1} className={cn(SELECT, 'min-w-0 shrink')}>
      <Icon name="shield" size={14} />
      <span className="truncate">Always ask</span>
      <ChevronDown className="size-[10px] text-text-faint" />
    </Button>
  )
}
