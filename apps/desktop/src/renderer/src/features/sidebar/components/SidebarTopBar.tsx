import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { SidebarHeader, SidebarTrigger } from '@renderer/components/ui/sidebar'
import { useSidebarNav } from '../hooks/useSidebarNav'
import { TOP_BUTTON } from '../lib/classes'

/**
 * The sidebar's top row: hide the sidebar and search. It is also where the window is
 * dragged from; on macOS it leaves room for the traffic lights.
 */
export function SidebarTopBar(): React.JSX.Element {
  const { openSearch } = useSidebarNav()
  return (
    <SidebarHeader className="app-drag sidebar-top flex-row gap-0.5 px-1 pt-0.5 pb-2.5 text-text-faint">
      <SidebarTrigger title="Hide sidebar (⌘B)" aria-label="Hide sidebar" className={TOP_BUTTON} />
      <Button
        variant="ghost"
        size="icon-xs"
        title="Search (⌘K)"
        className={TOP_BUTTON}
        onClick={openSearch}
      >
        <Icon name="search" className="size-[15px]" />
      </Button>
    </SidebarHeader>
  )
}
