import type { AgentStatus } from '@shared/models'

/**
 * The short line under an AI's name on its card: the status as it is when it's missing or
 * signed out; for a ready one, how it's reached (the "Ready" dot says the rest) and its plan.
 */
export function agentCardLine(agent: AgentStatus, status: string): string {
  if (!agent.installed || agent.loggedIn === false) return status
  const how = status.replace(/^Ready · /, '')
  const plan = agent.plan ? ` · ${agent.plan.charAt(0).toUpperCase()}${agent.plan.slice(1)}` : ''
  return `${how.charAt(0).toUpperCase()}${how.slice(1)}${plan}`
}
