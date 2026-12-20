import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from '@renderer/components/ui/resizable'
import { SidebarInset, SidebarProvider } from '@renderer/components/ui/sidebar'
import { AppSidebar } from '@renderer/features/sidebar/AppSidebar'
import { cn } from '@renderer/lib/cn'
import { ProjectActionHost } from './ProjectActionHost'
import { ShowSidebarButton } from './ShowSidebarButton'
import { useAppShell } from './hooks/useAppShell'

/** The window after setup: the sidebar, and the page beside it (Home, a project, Settings); drag between them to resize. */
export function AppShell({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { layout, sidebarPanel, sidebarOpen, setSidebarOpen, onSidebarResize } = useAppShell()
  return (
    <SidebarProvider
      open={sidebarOpen}
      onOpenChange={setSidebarOpen}
      className="app-shell min-h-0"
      data-sidebar-hidden={sidebarOpen ? undefined : ''}
    >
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
        {/* No line: the sidebar sits on the window, the cards beside it have their own edges. */}
        <ResizableHandle
          className={cn('before:bg-transparent', !sidebarOpen && 'pointer-events-none invisible')}
        />
        <ResizablePanel id="page" minSize={600}>
          <SidebarInset className="flex h-full min-h-0 min-w-0 flex-1 flex-row bg-window">
            {children}
          </SidebarInset>
        </ResizablePanel>
      </ResizablePanelGroup>
      <ProjectActionHost />
      {/* Last in the page: Electron applies drag areas in order, so this one wins its spot. */}
      {!sidebarOpen && <ShowSidebarButton />}
    </SidebarProvider>
  )
}
