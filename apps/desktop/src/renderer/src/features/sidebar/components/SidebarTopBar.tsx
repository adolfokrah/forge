import { Icon } from '@renderer/components/ui/Icon'
import { SidebarHeader, useSidebar } from '@renderer/components/ui/sidebar'
import { useSidebarNav } from '../hooks/useSidebarNav'

/**
 * The sidebar's top row: hide the sidebar and search. It is also where the window is
 * dragged from; on macOS it leaves room for the traffic lights.
 */
export function SidebarTopBar(): React.JSX.Element {
  const { toggleSidebar } = useSidebar()
  const { openSearch } = useSidebarNav()
  return (
    <SidebarHeader className="app-drag sidebar-top flex-row gap-0.5 px-1 pt-0.5 pb-2.5 text-text-faint">
      <button
        type="button"
        title="Hide sidebar (⌘B)"
        className="app-no-drag grid size-[26px] place-items-center rounded-md hover:bg-ink-hover hover:text-paper"
        onClick={toggleSidebar}
      >
        <Icon name="layout-sidebar-left" size={15} />
      </button>
      <button
        type="button"
        title="Search (⌘K)"
        className="app-no-drag grid size-[26px] place-items-center rounded-md hover:bg-ink-hover hover:text-paper"
        onClick={openSearch}
      >
        <Icon name="search" size={15} />
      </button>
    </SidebarHeader>
  )
}
