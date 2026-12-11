import { useEffect } from 'react'
import { useUi } from '@renderer/stores/ui'
import type { Command } from '../types'

/** Cmd+K or Cmd+Shift+P opens the palette, like VS Code; the shortcuts it lists work anywhere. */
export function usePaletteShortcuts(commands: Command[]): void {
  const setPalette = useUi((s) => s.setPalette)
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const mod = e.metaKey || e.ctrlKey
      if (!mod) return
      const key = e.key.toLowerCase()
      if (key === 'k' || (e.shiftKey && key === 'p')) {
        e.preventDefault()
        setPalette(true)
        return
      }
      const hit = commands.find((c) => c.keys?.[1]?.toLowerCase() === key && !e.shiftKey)
      if (hit) {
        e.preventDefault()
        hit.run()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setPalette, commands])
}
