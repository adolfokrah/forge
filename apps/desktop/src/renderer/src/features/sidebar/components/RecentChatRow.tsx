import { AgentTile } from '@renderer/components/AgentTile'
import { Icon } from '@renderer/components/ui/Icon'
import {
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem
} from '@renderer/components/ui/sidebar'
import { cn } from '@renderer/lib/cn'
import { FADE_FOR_DELETE, FULL_WIDTH, ROW } from '../lib/classes'
import type { RecentChat } from '../lib/recent-chats'
import { shortAgo } from '../lib/short-ago'
import { RunningSpinner } from './RunningSpinner'

/** One chat in the sidebar: its title, below it its AI's tile, the model and when, and delete on hover. */
export function RecentChatRow({
  r,
  agent,
  model,
  active,
  working,
  onOpen,
  onDelete
}: {
  r: RecentChat
  /** The AI of its latest reply, for the tile before the model name; none before one. */
  agent: string | null
  /** The model's name for the second line; null before a reply. */
  model: string | null
  active: boolean
  working: boolean
  onOpen: () => void
  onDelete: () => void
}): React.JSX.Element {
  return (
    <SidebarMenuItem className="group/chat">
      <SidebarMenuButton
        isActive={active}
        title={r.chat.title}
        className={cn(ROW, FULL_WIDTH)}
        onClick={onOpen}
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className={cn('truncate', FADE_FOR_DELETE)}>{r.chat.title}</span>
          <span className="flex items-center gap-1.5 text-[12px] leading-[1.3] text-text-faint">
            {agent && (
              <AgentTile id={agent} alt="" className="size-[13px] shrink-0 rounded-[4px]" />
            )}
            <span className="min-w-0 flex-1 truncate">{model}</span>
            {working ? (
              <RunningSpinner title="Working" />
            ) : (
              <span className="shrink-0">{shortAgo(r.chat.updatedAt)}</span>
            )}
          </span>
        </span>
      </SidebarMenuButton>
      {!working && (
        <SidebarMenuAction
          showOnHover
          title="Delete chat"
          aria-label="Delete chat"
          className="text-text-faint hover:text-paper"
          onClick={onDelete}
        >
          <Icon name="trash" className="size-[13px]" />
        </SidebarMenuAction>
      )}
    </SidebarMenuItem>
  )
}
