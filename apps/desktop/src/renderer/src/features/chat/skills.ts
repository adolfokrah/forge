import { useEffect, useState } from 'react'
import type { SlashCommandInfo } from '@shared/models'

/**
 * Everything "/" can run with the picked AI: the project's skills, Forge's,
 * the person's own and useful built-in commands. Reloaded when the box gets focus.
 */
export function useCommands(
  projectId: string,
  modelId: string | null
): { commands: SlashCommandInfo[]; reload: () => void } {
  const [commands, setCommands] = useState<SlashCommandInfo[]>([])
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!modelId) return
    let alive = true
    void window.forge.agents.commands(projectId, modelId).then((res) => {
      if (alive && res.success) setCommands(res.data)
    })
    return () => {
      alive = false
    }
  }, [projectId, modelId, tick])
  return { commands, reload: () => setTick((t) => t + 1) }
}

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
