// shadcn/ui Resizable (react-resizable-panels v4), restyled as a VS Code sash: a 1px line, lit while dragged.
import { Group, Panel, Separator } from 'react-resizable-panels'
import { cn } from '@renderer/lib/cn'

export function ResizablePanelGroup({
  className,
  ...props
}: React.ComponentProps<typeof Group>): React.JSX.Element {
  return <Group className={cn('flex h-full w-full', className)} {...props} />
}

export const ResizablePanel = Panel

export function ResizableHandle({
  className,
  ...props
}: React.ComponentProps<typeof Separator>): React.JSX.Element {
  return (
    <Separator
      className={cn(
        'app-no-drag relative z-[5] -mx-[2px] w-[5px] flex-none cursor-col-resize bg-transparent outline-none before:absolute before:inset-y-0 before:left-[2px] before:w-px before:bg-line after:absolute after:inset-0 after:transition-colors after:delay-150 hover:after:bg-brand focus-visible:after:bg-brand data-[separator=active]:after:bg-brand',
        className
      )}
      {...props}
    />
  )
}
