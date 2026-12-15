import { Icon } from '@renderer/components/ui/Icon'
import {
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem
} from '@renderer/components/ui/sidebar'
import { cn } from '@renderer/lib/cn'
import { useProjectChats } from '../hooks/useProjectChats'
import { shortAgo } from '../lib/short-ago'
import { MORE_ROW, ROW, ROW_TIME } from '../lib/classes'
import { RunningDot } from './RunningDot'

/** A project's chats under it in the sidebar: the latest few, the open one, "Show N more". */
export function ProjectChats({
  projectId,
  isOpenProject
}: {
  projectId: string
  isOpenProject: boolean
}): React.JSX.Element {
  const { chats, hiddenCount, showMore, currentChat, working, openChat, deleteChat } =
    useProjectChats(projectId, isOpenProject)
  return (
    <SidebarMenuSub className="mx-0 mt-0.5 mb-1.5 ml-[13px] gap-px border-line-soft py-0 pr-0 pl-2">
      {chats.map((c) => (
        <SidebarMenuSubItem key={c.id} className="group/chat">
          <SidebarMenuSubButton
            asChild
            isActive={c.id === currentChat}
            className={cn(ROW, 'w-full pr-[9px]')}
          >
            <button type="button" onClick={() => openChat(c.id)}>
              <span className="truncate">{c.title}</span>
              {c.id === currentChat && working ? (
                <RunningDot title="Working" />
              ) : (
                <span className={cn(ROW_TIME, 'group-hover/chat:invisible')}>
                  {shortAgo(c.updatedAt)}
                </span>
              )}
            </button>
          </SidebarMenuSubButton>
          {!(c.id === currentChat && working) && (
            <button
              type="button"
              title="Delete chat"
              className="absolute top-1/2 right-1.5 hidden -translate-y-1/2 rounded p-0.5 text-text-faint group-hover/chat:block hover:text-paper"
              onClick={() => deleteChat(c.id)}
            >
              <Icon name="trash" size={13} />
            </button>
          )}
        </SidebarMenuSubItem>
      ))}
      {hiddenCount > 0 && (
        <SidebarMenuSubItem>
          <SidebarMenuSubButton asChild className={cn(ROW, MORE_ROW)}>
            <button type="button" onClick={showMore}>
              Show {hiddenCount} more
            </button>
          </SidebarMenuSubButton>
        </SidebarMenuSubItem>
      )}
    </SidebarMenuSub>
  )
}
