import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from '@renderer/components/ui/resizable'
import { SidebarInset, SidebarProvider } from '@renderer/components/ui/sidebar'
import { AppSidebar } from '@renderer/features/sidebar/AppSidebar'
import { cn } from '@renderer/lib/cn'
import { ProjectActionHost } from './ProjectActionHost'
import { useAppShell } from './hooks/useAppShell'

/** The window after setup: the sidebar, and the page beside it (Home, a project, Settings); drag between them to resize. */
export function AppShell({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { layout, sidebarPanel, sidebarOpen, setSidebarOpen, onSidebarResize } = useAppShell()
  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen} className="app-shell min-h-0">
      <ResizablePanelGroup orientation="horizontal" {...layout}>
        <ResizablePanel
          id="sidebar"
          panelRef={sidebarPanel}
          defaultSize={216}
          minSize={180}
          maxSize={360}
          collapsible
          collapsedSize={0}
          onResize={onSidebarResize}
        >
          <AppSidebar />
        </ResizablePanel>
        <ResizableHandle className={cn(!sidebarOpen && 'sash-hidden')} />
        <ResizablePanel id="page" minSize={600}>
          <SidebarInset className="screen active h-full min-w-0 flex-row bg-ink">
            {children}
          </SidebarInset>
        </ResizablePanel>
      </ResizablePanelGroup>
      <ProjectActionHost />
    </SidebarProvider>
  )
}
