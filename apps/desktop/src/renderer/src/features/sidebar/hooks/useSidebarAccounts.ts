import type { AgentId } from '@shared/models'
import type { AccountMenuItems } from '@renderer/components/layout/AccountMenu'
import { useAccountMenu } from '@renderer/components/layout/hooks/useAccountMenu'
import { usageSummary } from '../lib/usage-summary'

/** The AI accounts button at the bottom of the sidebar: its marks, summary line and the menu it opens. */
export function useSidebarAccounts(): {
  ref: React.RefObject<HTMLDivElement | null>
  open: boolean
  toggle: () => void
  agents: AgentId[]
  summary: string
  items: AccountMenuItems
} {
  const { ref, open, toggle, ...items } = useAccountMenu()
  return {
    ref,
    open,
    toggle,
    agents: items.rows.slice(0, 3).map((r) => r.id),
    summary: usageSummary(items.rows, items.usage),
    items
  }
}
