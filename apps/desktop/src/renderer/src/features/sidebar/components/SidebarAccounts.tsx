import { AGENT_TILE } from '@renderer/features/setup/lib/tiles'
import { AccountMenuPanel } from '@renderer/features/accounts/components/AccountMenuPanel'
import { Popover, PopoverContent, PopoverTrigger } from '@renderer/components/ui/popover'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@renderer/components/ui/sidebar'
import { cn } from '@renderer/lib/cn'
import { useSidebarAccounts } from '../hooks/useSidebarAccounts'
import { CaretUp as ChevronUp } from '@phosphor-icons/react'

/** "AI accounts" at the bottom of the sidebar: the AIs' marks, how much of each plan is used, and their menu. */
export function SidebarAccounts(): React.JSX.Element {
  const { agents, summary, menu } = useSidebarAccounts()
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <Popover open={menu.open} onOpenChange={menu.setOpen}>
          <PopoverTrigger asChild>
            <SidebarMenuButton
              size="lg"
              title="AI accounts"
              className="mt-1.5 h-auto gap-2.5 rounded-none rounded-b-[9px] border-t border-line px-[9px] py-2 hover:rounded-[9px] hover:bg-ink-3 data-[state=open]:rounded-[9px] data-[state=open]:bg-ink-3"
            >
              <span className="flex shrink-0">
                {agents.map((id, i) => (
                  <img
                    key={id}
                    src={AGENT_TILE[id]}
                    alt=""
                    className={cn(
                      'size-[18px] rounded-[5px] border-2 border-ink-2',
                      i > 0 && '-ml-1.5'
                    )}
                  />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <b className="block text-[13.5px] font-medium text-paper">AI accounts</b>
                {summary && (
                  <small className="block truncate text-[12px] text-text-faint">{summary}</small>
                )}
              </span>
              <ChevronUp className="size-3 text-text-faint" />
            </SidebarMenuButton>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="start"
            sideOffset={4}
            data-testid="account-menu"
            className="max-h-[calc(100vh-80px)] w-[400px] overflow-y-auto rounded-[14px] p-1.5 text-[13.5px] shadow-[0_30px_80px_-20px_var(--shade)]"
          >
            <AccountMenuPanel menu={menu} />
          </PopoverContent>
        </Popover>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
