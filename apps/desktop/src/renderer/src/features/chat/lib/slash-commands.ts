import type { SlashCommandInfo } from '@shared/models'

/** What the user is typing after "/", or null when no command menu should show. */
export function slashQuery(text: string): string | null {
  const m = text.match(/^\/([\w:.-]*)$/i)
  return m ? m[1].toLowerCase() : null
}

const MAX_SHOWN = 40

/** The commands whose name or description has the typed words, at most a screenful. */
export function matchCommands(commands: SlashCommandInfo[], query: string): SlashCommandInfo[] {
  return commands
    .filter(
      (c) => c.name.toLowerCase().includes(query) || c.description.toLowerCase().includes(query)
    )
    .slice(0, MAX_SHOWN)
}

/** The "/" list's groups: each run of commands from one place, in list order. */
export function groupBySource(
  items: SlashCommandInfo[]
): { source: SlashCommandInfo['source']; items: SlashCommandInfo[] }[] {
  const out: { source: SlashCommandInfo['source']; items: SlashCommandInfo[] }[] = []
  for (const c of items) {
    const last = out[out.length - 1]
    if (last?.source === c.source) last.items.push(c)
    else out.push({ source: c.source, items: [c] })
  }
  return out
}
