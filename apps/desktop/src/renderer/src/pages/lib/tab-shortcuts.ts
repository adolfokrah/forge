// Keyboard shortcuts that open the pane's tabs, from anywhere in a project. "mod" is ⌘ on a
// Mac, else Ctrl (see keysFor in the Settings' shortcuts list).

/** The keys for each tab, by its id in the new-tab options ("browser", "terminal", or a tool tab). */
export const TAB_SHORTCUTS: Record<string, string[]> = {
  browser: ['⇧', 'mod', 'B'],
  code: ['⇧', 'mod', 'E'],
  history: ['⇧', 'mod', 'H'],
  artifacts: ['⇧', 'mod', 'D'],
  motion: ['⇧', 'mod', 'M'],
  analytics: ['⇧', 'mod', 'A'],
  terminal: ['mod', 'J']
}

/** What a shortcut opens, in words for Settings › Keyboard shortcuts. */
export const TAB_SHORTCUT_LABELS: Record<string, string> = {
  browser: 'Open a browser tab',
  code: 'Open Code',
  history: 'Open History',
  artifacts: 'Open Design',
  motion: 'Open Motion',
  analytics: 'Open Analytics',
  terminal: 'Open a terminal'
}

/** The parts of a key press a shortcut is matched on. */
export interface KeyPress {
  key: string
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
}

/** The tab a key press opens (its id), or null when it's no tab shortcut. */
export function tabForKeys(e: KeyPress, isMac: boolean): string | null {
  const mod = isMac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey
  if (!mod || e.altKey) return null
  const key = e.key.toLowerCase()
  for (const [id, keys] of Object.entries(TAB_SHORTCUTS))
    if (keys.at(-1)!.toLowerCase() === key && keys.includes('⇧') === e.shiftKey) return id
  return null
}
