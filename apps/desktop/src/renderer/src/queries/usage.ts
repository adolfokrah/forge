import { useQuery } from '@tanstack/react-query'
import type { AgentId, AgentUsage, ModelOption } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

type UsageByAgent = Partial<Record<AgentId, AgentUsage>>

export const usageKey = ['usage'] as const

/** How much of each AI plan is used. Main also pushes changes (see lib/query-events.ts). */
export function useAgentUsage(): { usage: UsageByAgent; reload: () => void } {
  const q = useQuery({
    queryKey: usageKey,
    queryFn: async (): Promise<UsageByAgent> => {
      const list = await unwrap(window.forge.usage.get())
      return {
        ...queryClient.getQueryData<UsageByAgent>(usageKey),
        ...Object.fromEntries(list.map((u) => [u.agent, u]))
      }
    }
  })
  return { usage: q.data ?? NO_USAGE, reload: () => void q.refetch() }
}

const NO_USAGE: UsageByAgent = {}

/** One agent's usage pushed by main, or its removal after an account change. */
export function setAgentUsage(agent: AgentId, usage: AgentUsage | null): void {
  queryClient.setQueryData<UsageByAgent>(usageKey, (u) => {
    const next = { ...u }
    if (usage) next[agent] = usage
    else delete next[agent]
    return next
  })
}

/** The most-used window of a plan, for warnings. */
export function tightest(u: AgentUsage | undefined): AgentUsage['windows'][number] | null {
  if (!u?.windows.length) return null
  return [...u.windows].sort((a, b) => b.usedPercent - a.usedPercent)[0]
}

/** True when the picked model's plan can't take new work. */
export function useBlocked(model: ModelOption | null): boolean {
  const { usage } = useAgentUsage()
  return model ? !!usage[model.agent]?.blocked : false
}
