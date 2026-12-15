import type { AgentId } from '@shared/models'
import { useAccountMenu } from '@renderer/features/accounts/hooks/useAccountMenu'
import { usageSummary } from '../lib/usage-summary'

/** The AI accounts button at the bottom of the sidebar: its marks, summary line and the menu it opens. */
export function useSidebarAccounts(): {
  agents: AgentId[]
  summary: string
  menu: ReturnType<typeof useAccountMenu>
} {
  const menu = useAccountMenu()
  return {
    agents: menu.rows.slice(0, 3).map((r) => r.id),
    summary: usageSummary(menu.rows, menu.usage),
    menu
  }
}
