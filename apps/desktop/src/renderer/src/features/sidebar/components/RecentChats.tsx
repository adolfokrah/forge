import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from '@renderer/components/ui/sidebar'
import { cn } from '@renderer/lib/cn'
import { useRecentChats } from '../hooks/useRecentChats'
import { MORE_ROW, ROW } from '../lib/classes'
import { ProjectTile } from './ProjectTile'
import { RecentChatRow } from './RecentChatRow'

/** The open project's chat sessions, newest first, under its name. Projects have their own page. */
export function RecentChats(): React.JSX.Element {
  const r = useRecentChats()
  return (
    <SidebarGroup className="p-0">
      <SidebarGroupLabel className="h-auto px-[9px] pt-4 pb-1.5 text-[12.5px] font-medium text-text-faint">
        {r.projectId && <ProjectTile id={r.projectId} className="mr-1.5 size-3.5" />}
        <span className="truncate">{r.projectName ?? 'Chats'}</span>
      </SidebarGroupLabel>
      {!r.projectName ? (
        <p className="px-[9px] text-[13px] leading-[1.55] text-text-faint">
          Open a project to see its chats.
        </p>
      ) : r.chats.length === 0 ? (
        <p className="px-[9px] text-[13px] leading-[1.55] text-text-faint">
          No chats yet. Start one with New chat.
        </p>
      ) : (
        <SidebarMenu className="gap-0.5">
          {r.chats.map((c) => (
            <RecentChatRow
              key={c.chat.id}
              r={c}
              agent={r.agentOf(c)}
              model={r.modelOf(c)}
              active={r.isOpen(c)}
              working={r.isWorking(c)}
              onOpen={() => r.openChat(c)}
              onDelete={() => r.deleteChat(c)}
            />
          ))}
          {r.hiddenCount > 0 && (
            <SidebarMenuItem>
              <SidebarMenuButton className={cn(ROW, MORE_ROW)} onClick={r.showMore}>
                Show {r.hiddenCount} more
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      )}
    </SidebarGroup>
  )
}
