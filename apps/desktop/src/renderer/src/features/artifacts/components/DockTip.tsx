import { Kbd } from '@renderer/components/ui/kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@renderer/components/ui/tooltip'

/** A dock button's tooltip: what it does, and its key when it has one. */
export function DockTip({
  label,
  keys,
  children
}: {
  label: string
  keys?: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="top" sideOffset={8} className="flex items-center gap-2">
        {label}
        {keys && <Kbd className="bg-ink-2 text-text-muted">{keys}</Kbd>}
      </TooltipContent>
    </Tooltip>
  )
}
