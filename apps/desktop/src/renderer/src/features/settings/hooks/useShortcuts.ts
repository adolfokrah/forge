import { IS_MAC } from '@renderer/lib/osWords'
import { SHORTCUTS, groupShortcuts, keysFor, type ShortcutGroup } from '../lib/shortcuts'

/** The keyboard shortcuts by where they work, with the keys this computer shows. */
export function useShortcuts(): {
  groups: { group: ShortcutGroup; items: { label: string; keys: string[][] }[] }[]
} {
  const rows = SHORTCUTS.map((s) => ({ ...s, keys: keysFor(s.keys, IS_MAC) }))
  return { groups: groupShortcuts(rows) }
}
