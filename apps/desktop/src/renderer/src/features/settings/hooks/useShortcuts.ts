import { useCommands } from '@renderer/features/palette/commands'

/** The keyboard shortcuts: the palette's own keys, then every command with keys. */
export function useShortcuts(): { rows: { label: string; keys: string[] }[] } {
  const commands = useCommands()
  const rows = [
    { label: 'Search commands', keys: ['⌘', 'K'] },
    { label: 'Search commands', keys: ['⌘', '⇧', 'P'] },
    ...commands.filter((c) => c.keys).map((c) => ({ label: c.label, keys: c.keys! }))
  ]
  return { rows }
}
