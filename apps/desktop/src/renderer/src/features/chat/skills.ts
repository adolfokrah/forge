import { useQuery } from '@tanstack/react-query'
import type { SlashCommandInfo } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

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

/** What the user is typing after "/", or null when no command menu should show. */
export function slashQuery(text: string): string | null {
  const m = text.match(/^\/([\w:.-]*)$/i)
  return m ? m[1].toLowerCase() : null
}

const MAX_SHOWN = 40

export function matchCommands(commands: SlashCommandInfo[], query: string): SlashCommandInfo[] {
  return commands
    .filter(
      (c) => c.name.toLowerCase().includes(query) || c.description.toLowerCase().includes(query)
    )
    .slice(0, MAX_SHOWN)
}
