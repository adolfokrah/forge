import type { AgentId, AgentStatus } from '@shared/models'

/** One AI account as the account menu lists it. */
export interface AccountRow {
  id: AgentId
  name: string
  detail: string
  /** The full status, for the same account actions used in Settings and setup. */
  agent: Extract<AgentStatus, { installed: true }>
}

/** The account menu's rows: each AI downloaded here, and whether it's signed in. */
export function accountRows(agents: AgentStatus[] | null | undefined): AccountRow[] {
  const names: Record<AgentId, string> = {
    claude: 'Claude',
    codex: 'ChatGPT',
    deepseek: 'DeepSeek',
    antigravity: 'Gemini (Antigravity)'
  }
  return (agents ?? [])
    .filter((a): a is Extract<AgentStatus, { installed: true }> => a.installed)
    .map((a) => {
      const name = names[a.id]
      const detail =
        a.loggedIn === false
          ? 'Not signed in'
          : a.account
            ? `${a.account}${a.plan ? ` · ${a.plan} plan` : ''}`
            : 'Signed in'
      return { id: a.id, name, detail, agent: a }
    })
}
