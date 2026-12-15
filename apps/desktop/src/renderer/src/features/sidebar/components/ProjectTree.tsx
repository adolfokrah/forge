import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from '@renderer/components/ui/sidebar'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { useProjectTree } from '../hooks/useProjectTree'
import { MORE_ROW, ROW } from '../lib/classes'
import { ProjectTreeItem } from './ProjectTreeItem'
import { SidebarEmptyHint } from './SidebarEmptyHint'

/** The sidebar's Projects: the recent ones, each opening to its chats, and "All projects". */
export function ProjectTree(): React.JSX.Element {
  const tree = useProjectTree()
  return (
    <SidebarGroup className="p-0">
      <SidebarGroupLabel className="h-auto px-[9px] pt-4 pb-1.5 text-[12.5px] font-medium text-text-faint">
        Projects
      </SidebarGroupLabel>
      <SidebarGroupAction
        title="New project"
        className="top-3.5 right-1 text-text-faint hover:bg-ink-hover hover:text-paper"
        onClick={tree.newProject}
      >
        <Icon name="add" />
      </SidebarGroupAction>
      {tree.loaded && tree.projects.length === 0 ? (
        <SidebarEmptyHint />
      ) : (
        <SidebarMenu className="gap-0.5">
          {tree.projects.map((p) => (
            <ProjectTreeItem
              key={p.id}
              project={p}
              isOpen={p.id === tree.currentId}
              expanded={tree.isExpanded(p.id)}
              renaming={tree.renamingId === p.id}
              onToggle={() => tree.toggle(p.id)}
              onOpen={() => tree.openProject(p.id)}
              onRename={() => tree.startRename(p.id)}
              onRenamed={tree.doneRenaming}
            />
          ))}
          {(tree.hasMore || tree.showingAll) && (
            <SidebarMenuItem>
              <SidebarMenuButton className={cn(ROW, MORE_ROW)} onClick={tree.toggleAll}>
                {tree.showingAll ? 'Fewer projects' : 'All projects'}
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      )}
    </SidebarGroup>
  )
}
