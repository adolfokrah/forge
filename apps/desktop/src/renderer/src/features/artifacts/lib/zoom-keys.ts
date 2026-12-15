/** A board zoom a key press asks for. */
export type ZoomKey = 'in' | 'out' | 'reset' | 'fit'

/** The board's zoom keys, as the dock's tooltips show them (⌘ on a Mac, Ctrl elsewhere). */
export function zoomKeyLabels(mac: boolean): Record<ZoomKey, string> {
  const mod = mac ? '⌘' : 'Ctrl+'
  return { in: `${mod}+`, out: `${mod}−`, reset: `${mod}0`, fit: '⇧1' }
}

/**
 * The zoom a key press asks for: ⌘= or ⌘+ in, ⌘- out, ⌘0 back to 100%, Shift+1 fit,
 * Z in and Shift+Z out
 * (Ctrl instead of ⌘ on Windows and Linux). Null for any other key.
 */
export function zoomKey(
  e: {
    key: string
    code?: string
    metaKey: boolean
    ctrlKey: boolean
    shiftKey: boolean
    altKey: boolean
  },
  mac: boolean
): ZoomKey | null {
  const mod = mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey
  if (e.altKey) return null
  if (mod) {
    if (e.key === '=' || e.key === '+') return 'in'
    if (e.key === '-' || e.key === '_') return 'out'
    if (e.key === '0' && !e.shiftKey) return 'reset'
    return null
  }
  if (e.metaKey || e.ctrlKey) return null
  if (e.shiftKey && (e.key === '!' || e.code === 'Digit1')) return 'fit'
  if (e.code === 'KeyZ' || e.key.toLowerCase() === 'z') return e.shiftKey ? 'out' : 'in'
  return null
}
