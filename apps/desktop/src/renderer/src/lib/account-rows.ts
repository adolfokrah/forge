import type { AgentId, AgentStatus } from '@shared/models'
import { AGENT_NAMES } from '@renderer/features/agents/agent-access-text'

/** One AI account as the account menu lists it. */
export interface AccountRow {
  id: AgentId
  name: string
  detail: string
  /** The full status, for the same account actions used in Settings and setup. */
  agent: Extract<AgentStatus, { installed: true }>
}

// Whose plan it is, for "Claude Pro · signed in".
const MAKER: Record<AgentId, string> = {
  claude: 'Claude',
  codex: 'ChatGPT',
  deepseek: 'DeepSeek',
  antigravity: 'Google'
}

/** The line under an AI's name: its plan (or account) and whether it's signed in. */
function accountDetail(a: Extract<AgentStatus, { installed: true }>): string {
  if (a.loggedIn === false) return 'Not signed in'
  if (a.plan) {
    const maker = MAKER[a.id]
    const plan = a.plan.toLowerCase().startsWith(maker.toLowerCase())
      ? a.plan
      : `${maker} ${a.plan}`
    return `${plan} · signed in`
  }
  if (a.account) return `${a.account} · signed in`
  return 'Signed in'
}

/** The account menu's rows: each AI downloaded here, and whether it's signed in. */
export function accountRows(agents: AgentStatus[] | null | undefined): AccountRow[] {
  return (agents ?? [])
    .filter((a): a is Extract<AgentStatus, { installed: true }> => a.installed)
    .map((a) => ({ id: a.id, name: AGENT_NAMES[a.id], detail: accountDetail(a), agent: a }))
}
