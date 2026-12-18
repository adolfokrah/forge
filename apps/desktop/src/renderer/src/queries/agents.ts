import { useQuery } from '@tanstack/react-query'
import type { AgentStatus, PromptAnswer, SlashCommandInfo } from '@shared/models'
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

/** The agent Forge uses by default: the first ready one, in the harnesses' order (Claude first). */
export function defaultAgent(agents: AgentStatus[] | null): AgentStatus | null {
  const ready = (agents ?? []).filter((a) => a.installed && a.loggedIn !== false)
  // A fallback (OpenCode's free models) is listed first but is the default only on its own.
  return ready.find((a) => !(a.installed && a.fallback)) ?? ready[0] ?? null
}

/**
 * Everything "/" can run with the picked AI: the project's skills, Forge's,
 * the person's own and useful built-in commands. Reloaded when the box gets focus.
 */
export function useCommands(
  projectId: string,
  modelId: string | null
): { commands: SlashCommandInfo[]; reload: () => void } {
  const q = useQuery({
    queryKey: ['commands', projectId, modelId],
    queryFn: () => unwrap(window.forge.agents.commands(projectId, modelId!)),
    enabled: !!modelId
  })
  return { commands: q.data ?? NO_COMMANDS, reload: () => void q.refetch() }
}

const NO_COMMANDS: SlashCommandInfo[] = []

/** Sends the person's answer to a question, permission request or plan the AI is waiting on. */
export function respondToPrompt(
  projectId: string,
  promptId: string,
  answer: PromptAnswer
): ReturnType<typeof window.forge.agents.respond> {
  return window.forge.agents.respond(projectId, promptId, answer)
}

/** Stops every AI reply running in the project (the preview's Stop: they share its browser). */
export function stopAgent(projectId: string): void {
  void window.forge.agents.cancel(projectId)
}

/** Listens for the AI's events (a step, a reply ending); returns the unsubscribe. */
export function onAgentEvent(cb: Parameters<Window['forge']['agents']['onEvent']>[0]): () => void {
  return window.forge.agents.onEvent(cb)
}
