import { AGENT_TILE } from '@renderer/features/setup/lib/tiles'
import { AccountMenuPanel } from '@renderer/features/accounts/components/AccountMenuPanel'
import { Popover, PopoverContent, PopoverTrigger } from '@renderer/components/ui/popover'
import { cn } from '@renderer/lib/cn'
import { useSidebarAccounts } from '../hooks/useSidebarAccounts'

/** "AI accounts" at the bottom of the sidebar: the AIs' marks, how much of each plan is used, and their menu. */
export function SidebarAccounts(): React.JSX.Element {
  const { agents, summary, menu } = useSidebarAccounts()
  return (
    <Popover open={menu.open} onOpenChange={menu.setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title="AI accounts"
          className="mt-1.5 flex w-full items-center gap-2.5 rounded-b-[9px] border-t border-line px-[9px] py-2 text-left hover:rounded-[9px] hover:bg-ink-3 data-[state=open]:rounded-[9px] data-[state=open]:bg-ink-3"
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
            <b className="block text-[12.5px] font-medium text-paper">AI accounts</b>
            {summary && (
              <small className="block truncate text-[11px] text-text-faint">{summary}</small>
            )}
          </span>
          <span className="text-[10px] text-text-faint">⌃</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        sideOffset={4}
        data-testid="account-menu"
        className="max-h-[calc(100vh-80px)] w-[400px] overflow-y-auto rounded-[14px] p-1.5 text-[12.5px] shadow-[0_30px_80px_-20px_#000]"
      >
        <AccountMenuPanel menu={menu} />
      </PopoverContent>
    </Popover>
  )
}
