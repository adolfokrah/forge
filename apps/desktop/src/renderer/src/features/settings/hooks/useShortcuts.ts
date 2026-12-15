import { IS_MAC } from '@renderer/lib/osWords'
import { SHORTCUTS, keysFor } from '../lib/shortcuts'

/** The keyboard shortcuts, with the keys this computer shows. */
export function useShortcuts(): { rows: { label: string; keys: string[][] }[] } {
  const rows = SHORTCUTS.map((s) => ({ label: s.label, keys: keysFor(s.keys, IS_MAC) }))
  return { rows }
}
