import type { ModelOption } from '@shared/models'
import { useAgentUsage, tightest } from '@renderer/queries/usage'

/** How much of the picked model's plan is used: its usage, and the fullest limit window. */
export function usePlanLimit(model: ModelOption | null): {
  u: ReturnType<typeof useAgentUsage>['usage'][ModelOption['agent']]
  w: ReturnType<typeof tightest>
} {
  const { usage } = useAgentUsage()
  const u = model ? usage[model.agent] : undefined
  const w = tightest(u)
  return { u, w }
}
