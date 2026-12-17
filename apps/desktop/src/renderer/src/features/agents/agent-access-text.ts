import type { AgentStatus, HarnessInfo } from '@shared/models'

// Wording for how each AI is reached (see AccessActions). Each AI's own words come from
// its harness (HarnessInfo.meta, and the ready line on its status); this picks the one
// for its state.

/** The line under an AI's name: missing, signed out, or ready. */
export function agentStatusText(agent: AgentStatus, info: HarnessInfo | null): string {
  if (!agent.installed) return info?.meta.about ?? ''
  if (agent.loggedIn === false) return info?.meta.signedOutText ?? ''
  return agent.readyText ?? 'Ready'
}
