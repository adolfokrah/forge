import { Sidebar, SidebarContent, SidebarFooter } from '@renderer/components/ui/sidebar'
import { ProjectTree } from './components/ProjectTree'
import { SidebarAccounts } from './components/SidebarAccounts'
import { SidebarNav } from './components/SidebarNav'
import { SidebarTopBar } from './components/SidebarTopBar'
import { SidebarUpdateCard } from './components/SidebarUpdateCard'

/** The window's left column: search, New chat, the project's tools, projects and their chats, AI accounts. */
export function AppSidebar(): React.JSX.Element {
  return (
    <Sidebar collapsible="offcanvas" className="app-sidebar border-r border-line">
      <SidebarTopBar />
      <SidebarContent className="gap-0.5 px-2">
        <SidebarNav />
        <ProjectTree />
      </SidebarContent>
      <SidebarFooter className="gap-0 p-2 pt-0">
        <SidebarUpdateCard />
        <SidebarAccounts />
      </SidebarFooter>
    </Sidebar>
  )
}
