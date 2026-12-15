import type { AgentId, AgentUsage, ModelOption } from '@shared/models'

/** A model on another AI plan that can take work now, to switch to when a plan runs out. */
export function switchTarget(
  options: ModelOption[] | null,
  usage: Partial<Record<AgentId, AgentUsage>>,
  current: ModelOption
): ModelOption | null {
  return (
    (options ?? []).find(
      (m) => m.available && m.agent !== current.agent && !usage[m.agent]?.blocked
    ) ?? null
  )
}
