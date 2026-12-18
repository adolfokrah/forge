import { Icon } from '@renderer/components/ui/Icon'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@renderer/components/ui/sidebar'
import { useSidebarNav } from '../hooks/useSidebarNav'
import { ROW } from '../lib/classes'
import { SidebarNeonItem } from './SidebarNeonItem'

/** New chat, Projects, then the open project's Connectors and (once added) Neon. Artifacts and Motion open from the pane's "+". */
export function SidebarNav(): React.JSX.Element {
  const { project, newChat, openConnectors, connectorsOpen, openProjects, projectsOpen } =
    useSidebarNav()
  return (
    <SidebarMenu className="gap-0.5">
      <SidebarMenuItem>
        <SidebarMenuButton
          className={ROW}
          title={project ? `New chat in ${project.name}` : 'Start a new project'}
          onClick={newChat}
        >
          <Icon name="add" /> New chat
        </SidebarMenuButton>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuButton className={ROW} isActive={projectsOpen} onClick={openProjects}>
          <Icon name="folder" /> Projects
        </SidebarMenuButton>
      </SidebarMenuItem>
      {project && (
        <>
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
