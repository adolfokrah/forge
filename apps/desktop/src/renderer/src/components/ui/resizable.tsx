// shadcn/ui Resizable (react-resizable-panels v4), restyled as a VS Code sash.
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
  return <Separator className={cn('sash', className)} {...props} />
}
