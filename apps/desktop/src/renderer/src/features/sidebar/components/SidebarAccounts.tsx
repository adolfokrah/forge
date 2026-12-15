import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { AccountMenu } from '@renderer/components/layout/AccountMenu'
import { cn } from '@renderer/lib/cn'
import { useSidebarAccounts } from '../hooks/useSidebarAccounts'
import { familyOf } from '@renderer/lib/agent-family'

/** "AI accounts" at the bottom of the sidebar: the AIs' marks, how much of each plan is used, and their menu. */
export function SidebarAccounts(): React.JSX.Element {
  const { ref, open, toggle, agents, summary, items } = useSidebarAccounts()
  return (
    <div className="relative" ref={ref}>
      {open && <AccountMenu menu={items} className="up left-0 right-auto" />}
      <button
        type="button"
        title="AI accounts"
        aria-expanded={open}
        onClick={toggle}
        className={cn(
          'mt-1.5 flex w-full items-center gap-2.5 rounded-b-[9px] border-t border-line px-[9px] py-2 text-left hover:rounded-[9px] hover:bg-ink-3',
          open && 'rounded-[9px] bg-ink-3'
        )}
      >
        <span className="flex shrink-0">
          {agents.map((id, i) => (
            <span
              key={id}
              className={cn(
                'grid size-[18px] place-items-center rounded-[5px] border-2 border-ink-2 bg-ink-3',
                i > 0 && '-ml-1.5'
              )}
            >
              <BrandIcon family={familyOf(id)} size={11} />
            </span>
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
    </div>
  )
}
