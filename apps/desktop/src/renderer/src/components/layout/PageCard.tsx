import { cn } from '@renderer/lib/cn'
import { CARD } from '@renderer/pages/lib/pane-classes'

/** A page beside the sidebar (Home, Settings, Projects…), in a card like a project's chat and panel. */
export function PageCard({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <div className="panel-group flex min-h-0 min-w-0 flex-1 p-2">
      <div className={cn(CARD, 'flex min-h-0 min-w-0 flex-1')}>{children}</div>
    </div>
  )
}
