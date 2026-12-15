import { Icon } from '@renderer/components/ui/Icon'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@renderer/components/ui/sidebar'
import { cn } from '@renderer/lib/cn'
import { useSidebarNav } from '../hooks/useSidebarNav'
import { ROW } from '../lib/classes'
import { SidebarNeonItem } from './SidebarNeonItem'

/** New chat, then the open project's Artifacts, Connectors and (once added) Neon. */
export function SidebarNav(): React.JSX.Element {
  const { project, newChat, openArtifacts, openConnectors, connectorsOpen } = useSidebarNav()
  return (
    <SidebarMenu className="gap-0.5">
      <SidebarMenuItem>
        <SidebarMenuButton
          className={cn(ROW, 'mb-1.5 border border-line-soft bg-ink-3 text-paper')}
          onClick={newChat}
        >
          <Icon name="add" /> New chat
        </SidebarMenuButton>
      </SidebarMenuItem>
      {project && (
        <>
          <SidebarMenuItem>
            <SidebarMenuButton className={ROW} onClick={openArtifacts}>
              <Icon name="layout" /> Artifacts
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton className={ROW} isActive={connectorsOpen} onClick={openConnectors}>
              <Icon name="plug" /> Connectors
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarNeonItem projectId={project.id} />
        </>
      )}
    </SidebarMenu>
  )
}
