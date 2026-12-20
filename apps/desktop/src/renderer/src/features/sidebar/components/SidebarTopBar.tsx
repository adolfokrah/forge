import { SidebarHeader, SidebarTrigger } from '@renderer/components/ui/sidebar'
import { TOP_BUTTON } from '../lib/classes'

/**
 * The sidebar's top row: hide the sidebar. It is also where the window is
 * dragged from; on macOS it leaves room for the traffic lights.
 */
export function SidebarTopBar(): React.JSX.Element {
  return (
    <SidebarHeader className="app-drag sidebar-top flex-row gap-0.5 px-1 pt-0.5 pb-2.5 text-text-faint">
      <SidebarTrigger title="Hide sidebar (⌘B)" aria-label="Hide sidebar" className={TOP_BUTTON} />
    </SidebarHeader>
  )
}
