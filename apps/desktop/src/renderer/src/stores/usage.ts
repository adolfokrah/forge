import { create } from 'zustand'
import type { AgentId, AgentUsage, ModelOption } from '@shared/models'

interface UsageState {
  usage: Partial<Record<AgentId, AgentUsage>>
  load: () => Promise<void>
}

export const useUsage = create<UsageState>((set) => ({
  usage: {},
  load: async () => {
    const res = await window.forge.usage.get()
    if (res.success)
      set((s) => ({
        usage: { ...s.usage, ...Object.fromEntries(res.data.map((u) => [u.agent, u])) }
      }))
  }
}))

export function subscribeUsage(): () => void {
  return window.forge.usage.onChanged(({ usage }) =>
    useUsage.setState((s) => ({ usage: { ...s.usage, [usage.agent]: usage } }))
  )
}

/** The most-used window of a plan, for warnings. */
export function tightest(u: AgentUsage | undefined): AgentUsage['windows'][number] | null {
  if (!u?.windows.length) return null
  return [...u.windows].sort((a, b) => b.usedPercent - a.usedPercent)[0]
}

/** True when the picked model's plan can't take new work. */
export function useBlocked(model: ModelOption | null): boolean {
  return useUsage((s) => (model ? !!s.usage[model.agent]?.blocked : false))
}
