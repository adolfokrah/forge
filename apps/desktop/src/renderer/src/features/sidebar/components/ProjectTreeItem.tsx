import type { Project } from '@shared/models'
import { ChevronRight } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@renderer/components/ui/collapsible'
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
    <Collapsible open={expanded} onOpenChange={onToggle} asChild>
      <SidebarMenuItem>
        {renaming ? (
          <div className="px-1 py-0.5">
            <RenameInput project={project} onDone={onRenamed} />
          </div>
        ) : (
          <>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                title={expanded ? 'Hide chats' : 'Show chats'}
                className="absolute top-4 left-0.5 z-10 h-5 w-3.5 -translate-y-1/2 rounded-[4px] text-[11px] text-text-faint hover:bg-transparent hover:text-paper"
              >
                <ChevronRight
                  className={cn('size-3 transition-transform', expanded && 'rotate-90')}
                  strokeWidth={2}
                />
              </Button>
            </CollapsibleTrigger>
            <SidebarMenuButton
              className={cn(ROW, 'gap-2 pl-[18px]', isOpen && 'font-medium text-paper')}
              onClick={onOpen}
            >
              <ProjectTile id={project.id} />
              <span className="truncate">{project.name}</span>
              {working ? (
                <RunningDot title="A chat is working" />
              ) : (
                <span
                  className={cn(
                    ROW_TIME,
                    'font-normal group-focus-within/menu-item:invisible group-hover/menu-item:invisible group-has-data-[state=open]/menu-item:invisible'
                  )}
                >
                  {shortAgo(project.updatedAt)}
                </span>
              )}
            </SidebarMenuButton>
          </>
        )}
        {!renaming && <ProjectRowMenu project={project} onRename={onRename} />}
        <CollapsibleContent>
          {expanded && <ProjectChats projectId={project.id} isOpenProject={isOpen} />}
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}
