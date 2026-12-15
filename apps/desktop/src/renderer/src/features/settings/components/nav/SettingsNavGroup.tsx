import type { Project } from '@shared/models'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from '@renderer/components/ui/sidebar'
import { ProjectTile } from '@renderer/features/sidebar/components/ProjectTile'
import { NAV_GROUP, NAV_ITEM } from '../../lib/classes'
import type { NavGroup } from '../../lib/settings-nav'

/** One group in the Settings nav: its name (the project's, with its tile) and its pages. */
export function SettingsNavGroup({
  group,
  current,
  project,
  go
}: {
  group: NavGroup
  current: string | null
  project: Project | null
  go: (id: string) => void
}): React.JSX.Element {
  return (
    <SidebarGroup className="p-0">
      <SidebarGroupLabel data-testid="settings-group" className={NAV_GROUP}>
        {project && <ProjectTile id={project.id} name={project.name} />}
        {group.label}
      </SidebarGroupLabel>
      <SidebarMenu className="gap-0">
        {group.sections.map((s) => (
          <SidebarMenuItem key={s.id}>
            <SidebarMenuButton
              isActive={current === s.id}
              className={NAV_ITEM}
              onClick={() => go(s.id)}
            >
              <s.icon strokeWidth={1.6} />
              <span>{s.title}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
