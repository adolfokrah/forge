import type { Project } from '@shared/models'
import { SidebarMenuButton, SidebarMenuItem } from '@renderer/components/ui/sidebar'
import { RenameInput } from '@renderer/features/projects/components/RenameInput'
import { useAiWorking } from '@renderer/hooks/useAiWorking'
import { cn } from '@renderer/lib/cn'
import { shortAgo } from '../lib/short-ago'
import { ROW, ROW_TIME } from '../lib/classes'
import { ProjectChats } from './ProjectChats'
import { ProjectRowMenu } from './ProjectRowMenu'
import { ProjectTile } from './ProjectTile'
import { RunningDot } from './RunningDot'

/** One project in the sidebar: caret, tile, name, time or running dot, ⋯, and its chats when open. */
export function ProjectTreeItem({
  project,
  isOpen,
  expanded,
  renaming,
  onToggle,
  onOpen,
  onRename,
  onRenamed
}: {
  project: Project
  /** The project the window shows. */
  isOpen: boolean
  expanded: boolean
  renaming: boolean
  onToggle: () => void
  onOpen: () => void
  onRename: () => void
  onRenamed: () => void
}): React.JSX.Element {
  const working = useAiWorking(project.id)
  return (
    <SidebarMenuItem>
      {renaming ? (
        <div className="px-1 py-0.5">
          <RenameInput project={project} onDone={onRenamed} />
        </div>
      ) : (
        <SidebarMenuButton
          asChild
          className={cn(ROW, 'gap-2 pl-1', isOpen && 'font-medium text-paper')}
        >
          <div
            role="button"
            tabIndex={0}
            onClick={onOpen}
            onKeyDown={(e) => e.key === 'Enter' && onOpen()}
          >
            <button
              type="button"
              title={expanded ? 'Hide chats' : 'Show chats'}
              aria-expanded={expanded}
              className="w-2.5 shrink-0 text-center text-[10px] text-text-faint"
              onClick={(e) => {
                e.stopPropagation()
                onToggle()
              }}
            >
              {expanded ? '▾' : '▸'}
            </button>
            <ProjectTile id={project.id} name={project.name} />
            <span className="truncate">{project.name}</span>
            {working ? (
              <RunningDot title="A chat is working" />
            ) : (
              <span className={cn(ROW_TIME, 'font-normal group-hover/menu-item:invisible')}>
                {shortAgo(project.updatedAt)}
              </span>
            )}
          </div>
        </SidebarMenuButton>
      )}
      {!renaming && <ProjectRowMenu project={project} onRename={onRename} />}
      {expanded && <ProjectChats projectId={project.id} isOpenProject={isOpen} />}
    </SidebarMenuItem>
  )
}
