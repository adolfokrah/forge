/** A shortcut listed in Settings: what it does and its keys ("mod" is ⌘ on a Mac, else Ctrl). */
export interface Shortcut {
  label: string
  keys: string[][]
}

/** Forge's keyboard shortcuts, the ones that work today, most used first. */
export const SHORTCUTS: Shortcut[] = [
  { label: 'Search commands', keys: [['mod', 'K']] },
  { label: 'New chat', keys: [['mod', 'L']] },
  { label: 'New project', keys: [['mod', 'N']] },
  { label: 'Open a project from a folder', keys: [['mod', 'O']] },
  { label: 'Send message', keys: [['↵']] },
  { label: 'New line in a message', keys: [['⇧', '↵']] },
  { label: 'Show or hide the sidebar', keys: [['mod', 'B']] },
  { label: 'Search settings', keys: [['mod', 'F']] },
  { label: 'Open Settings', keys: [['mod', ',']] }
]

/** The keys as this computer names them: ⌘ on a Mac, Ctrl elsewhere. */
export function keysFor(keys: string[][], mac: boolean): string[][] {
  return keys.map((combo) => combo.map((k) => (k === 'mod' ? (mac ? '⌘' : 'Ctrl') : k)))
}
