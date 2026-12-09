import { useQuery } from '@tanstack/react-query'
import type { AgentStatus } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

export const agentsKey = ['agents'] as const

/** Claude Code and Codex on this computer: installed, signed in, which account. */
export function useAgentList(): {
  agents: AgentStatus[] | null
  checking: boolean
  error: string | null
  detect: () => void
} {
  const q = useQuery({
    queryKey: agentsKey,
    queryFn: () => unwrap(window.forge.agents.detect()),
    staleTime: Infinity
  })
  return {
    agents: q.data ?? null,
    checking: q.isFetching,
    error: q.error?.message ?? null,
    detect: () => void q.refetch()
  }
}

/** Checks the AI tools again (after an install or a sign-in). */
export function detectAgents(): void {
  void queryClient.invalidateQueries({ queryKey: agentsKey })
}

/** The agent Forge uses by default: Claude when it is ready, else any ready agent. */
export function defaultAgent(agents: AgentStatus[] | null): AgentStatus | null {
  const ready = (agents ?? []).filter((a) => a.installed && a.loggedIn !== false)
  return ready.find((a) => a.id === 'claude') ?? ready[0] ?? null
}
