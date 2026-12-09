import { create } from 'zustand'
import type { AgentStatus } from '@shared/models'

interface AgentsState {
  agents: AgentStatus[] | null
  checking: boolean
  error: string | null
  detect: () => Promise<void>
}

export const useAgents = create<AgentsState>((set) => ({
  agents: null,
  checking: false,
  error: null,
  detect: async () => {
    set({ checking: true, error: null })
    const res = await window.forge.agents.detect()
    if (res.success) set({ agents: res.data, checking: false })
    else set({ error: res.error.message, checking: false })
  }
}))

/** The agent Forge uses by default: Claude when it is ready, else any ready agent. */
export function defaultAgent(agents: AgentStatus[] | null): AgentStatus | null {
  const ready = (agents ?? []).filter((a) => a.installed && a.loggedIn !== false)
  return ready.find((a) => a.id === 'claude') ?? ready[0] ?? null
}
