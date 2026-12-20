import { Sidebar, SidebarContent, SidebarFooter } from '@renderer/components/ui/sidebar'
import { RecentChats } from './components/RecentChats'
import { SidebarAccounts } from './components/SidebarAccounts'
import { SidebarNav } from './components/SidebarNav'
import { SidebarTopBar } from './components/SidebarTopBar'
import { WhatsNewCard } from '@renderer/features/whatsnew/components/WhatsNewCard'
import { SidebarUpdateCard } from './components/SidebarUpdateCard'

/** The window's left column: search, New chat, Projects, the project's tools, recent chats, AI accounts. */
export function AppSidebar(): React.JSX.Element {
  return (
    <Sidebar collapsible="none" className="app-sidebar h-full w-full">
      <SidebarTopBar />
      <SidebarContent className="gap-0.5 px-2">
        <SidebarNav />
        <RecentChats />
      </SidebarContent>
      <SidebarFooter className="gap-0 p-2 pt-0">
        <WhatsNewCard />
        <SidebarUpdateCard />
        <SidebarAccounts />
      </SidebarFooter>
    </Sidebar>
  )
}
