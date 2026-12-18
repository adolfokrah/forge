import { TAB_SHORTCUT_LABELS, TAB_SHORTCUTS } from '@renderer/pages/lib/tab-shortcuts'
/** Where a shortcut works, for the groups on the Shortcuts page. */
export type ShortcutGroup = 'Everywhere' | 'Chat' | 'Project tabs' | 'Design board'

/** A shortcut listed in Settings: what it does and its keys ("mod" is ⌘ on a Mac, else Ctrl). */
export interface Shortcut {
  label: string
  keys: string[][]
  group: ShortcutGroup
}

/** The groups, in the order the page shows them. */
export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  'Everywhere',
  'Chat',
  'Project tabs',
  'Design board'
]

/** Forge's keyboard shortcuts, the ones that work today, most used first. */
export const SHORTCUTS: Shortcut[] = [
  { label: 'Search commands', keys: [['mod', 'K']], group: 'Everywhere' },
  { label: 'New project', keys: [['mod', 'N']], group: 'Everywhere' },
  { label: 'Open a project from a folder', keys: [['mod', 'O']], group: 'Everywhere' },
  { label: 'Show or hide the sidebar', keys: [['mod', 'B']], group: 'Everywhere' },
  { label: 'Search settings', keys: [['mod', 'F']], group: 'Everywhere' },
  { label: 'Open Settings', keys: [['mod', ',']], group: 'Everywhere' },
  { label: 'New chat', keys: [['mod', 'L']], group: 'Chat' },
  { label: 'Send message', keys: [['↵']], group: 'Chat' },
  { label: 'New line in a message', keys: [['⇧', '↵']], group: 'Chat' },
  ...Object.entries(TAB_SHORTCUTS).map(([id, keys]) => ({
    label: TAB_SHORTCUT_LABELS[id],
    keys: [keys],
    group: 'Project tabs' as const
  })),
  { label: 'Select and move', keys: [['V']], group: 'Design board' },
  { label: 'Move around', keys: [['H'], ['Space']], group: 'Design board' },
  { label: 'New frame', keys: [['F']], group: 'Design board' },
  { label: 'Draw on a frame', keys: [['D']], group: 'Design board' },
  { label: 'Pin a note for the AI', keys: [['N']], group: 'Design board' },
  { label: 'Zoom in', keys: [['Z'], ['mod', '+']], group: 'Design board' },
  {
    label: 'Zoom out',
    keys: [
      ['⇧', 'Z'],
      ['mod', '−']
    ],
    group: 'Design board'
  },
  { label: 'Zoom to 100%', keys: [['mod', '0']], group: 'Design board' },
  { label: 'Fit everything', keys: [['⇧', '1']], group: 'Design board' }
]

/** The shortcuts split by where they work, in the page's order; empty groups left out. */
export function groupShortcuts<T extends { group: ShortcutGroup }>(
  list: T[]
): { group: ShortcutGroup; items: T[] }[] {
  return SHORTCUT_GROUPS.map((group) => ({
    group,
    items: list.filter((s) => s.group === group)
  })).filter((g) => g.items.length > 0)
}

/** The keys as this computer names them: ⌘ on a Mac, Ctrl elsewhere. */
export function keysFor(keys: string[][], mac: boolean): string[][] {
  return keys.map((combo) => combo.map((k) => (k === 'mod' ? (mac ? '⌘' : 'Ctrl') : k)))
}
