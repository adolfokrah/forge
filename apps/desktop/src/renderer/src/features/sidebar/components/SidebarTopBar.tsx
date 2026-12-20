import { SidebarHeader, SidebarTrigger } from '@renderer/components/ui/sidebar'
import { NavButtons } from '@renderer/features/navigation/components/NavButtons'
import { TOP_BUTTON } from '../lib/classes'

/**
 * The sidebar's top row: the app's name, then hide the sidebar. It is also where the window is
 * dragged from; on macOS it leaves room for the traffic lights.
 */
export function SidebarTopBar(): React.JSX.Element {
  return (
    <SidebarHeader className="app-drag sidebar-top flex-row items-center gap-0.5 px-1 pt-0.5 pb-2.5 text-text-faint">
      <span className="truncate pl-1 text-[13px] font-medium text-paper select-none">ForgeAi</span>
      <SidebarTrigger title="Hide sidebar (⌘B)" aria-label="Hide sidebar" className={TOP_BUTTON} />
      <span className="flex-1" />
      <NavButtons />
    </SidebarHeader>
  )
}
