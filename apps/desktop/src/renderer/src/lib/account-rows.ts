import type { AgentId, AgentStatus, HarnessInfo } from '@shared/models'
import { harnessById } from './harness-info'

/** One AI account as the account menu lists it. */
export interface AccountRow {
  id: AgentId
  name: string
  detail: string
  /** The full status, for the same account actions used in Settings and setup. */
  agent: Extract<AgentStatus, { installed: true }>
}

/** The line under an AI's name: its plan (or account) and whether it's signed in. */
function accountDetail(a: Extract<AgentStatus, { installed: true }>, maker: string): string {
  if (a.loggedIn === false) return 'Not signed in'
  if (a.plan) {
    const plan = a.plan.toLowerCase().startsWith(maker.toLowerCase())
      ? a.plan
      : `${maker} ${a.plan}`
    return `${plan} · signed in`
  }
  if (a.account) return `${a.account} · signed in`
  return 'Signed in'
}

/** The account menu's rows: each AI downloaded here, and whether it's signed in. */
export function accountRows(
  agents: AgentStatus[] | null | undefined,
  harnesses: HarnessInfo[]
): AccountRow[] {
  return (agents ?? [])
    .filter((a): a is Extract<AgentStatus, { installed: true }> => a.installed)
    .map((a) => {
      // Whose plan it is, for "Claude Pro · signed in".
      const meta = harnessById(harnesses, a.id)?.meta
      return {
        id: a.id,
        name: meta?.name ?? a.id,
        detail: accountDetail(a, meta?.maker ?? ''),
        agent: a
      }
    })
}
