import { SidebarInset, SidebarProvider } from '@renderer/components/ui/sidebar'
import { AppSidebar } from '@renderer/features/sidebar/AppSidebar'
import { ProjectActionHost } from './ProjectActionHost'
import { useAppShell } from './hooks/useAppShell'

/** The window after setup: the sidebar, and the page beside it (Home, a project, Settings). */
export function AppShell({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { sidebarOpen, setSidebarOpen } = useAppShell()
  return (
    <SidebarProvider
      open={sidebarOpen}
      onOpenChange={setSidebarOpen}
      className="app-shell"
      style={{ '--sidebar-width': '216px' } as React.CSSProperties}
    >
      <AppSidebar />
      <SidebarInset className="screen active min-w-0 flex-row bg-ink">{children}</SidebarInset>
      <ProjectActionHost />
    </SidebarProvider>
  )
}
