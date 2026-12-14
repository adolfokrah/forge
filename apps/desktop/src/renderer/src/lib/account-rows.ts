import type { AgentId, AgentStatus } from '@shared/models'

/** One AI account as the account menu lists it. */
export interface AccountRow {
  id: AgentId
  name: string
  detail: string
  /** Set up and not signed out, so its usage is worth showing. */
  ok: boolean
}

/** The account menu's rows: each AI, and whether it's set up and signed in on this computer. */
export function accountRows(
  agents: AgentStatus[] | null | undefined,
  computer: string
): AccountRow[] {
  const names: Record<AgentId, string> = {
    claude: 'Claude',
    codex: 'ChatGPT',
    deepseek: 'DeepSeek',
    antigravity: 'Antigravity'
  }
  return (agents ?? []).map((a) => {
    const name = names[a.id]
    const detail = !a.installed
      ? `Not set up on this ${computer}`
      : a.loggedIn === false
        ? 'Not signed in'
        : a.account
          ? `${a.account}${a.plan ? ` · ${a.plan} plan` : ''}`
          : 'Signed in'
    return { id: a.id, name, detail, ok: a.installed && a.loggedIn !== false }
  })
}
