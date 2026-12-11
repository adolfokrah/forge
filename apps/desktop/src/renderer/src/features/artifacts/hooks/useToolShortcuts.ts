import { useEffect } from 'react'
import type { Tool } from '../types'

/** The dock's keys (V, H, N, D, F, Escape, Shift+1), and Space held to move around. */
export function useToolShortcuts({
  active,
  setSpace,
  setTool,
  setGhost,
  setSelIds,
  fit
}: {
  active: boolean
  setSpace: (held: boolean) => void
  setTool: (t: Tool) => void
  setGhost: (g: { x: number; y: number } | null) => void
  setSelIds: React.Dispatch<React.SetStateAction<string[]>>
  fit: () => void
}): void {
  useEffect(() => {
    if (!active) return
    const down = (e: KeyboardEvent): void => {
      const typing = (e.target as HTMLElement).closest('input, textarea, [contenteditable]')
      if (typing) return
      if (e.code === 'Space') setSpace(true)
      if (e.key === 'v') setTool('select')
      if (e.key === 'h') setTool('hand')
      if (e.key === 'n') setTool('note')
      if (e.key === 'd') setTool('draw')
      if (e.key === 'f') setTool('frame')
      if (e.key === 'Escape') {
        setTool('select')
        setGhost(null)
        setSelIds((s) => (s.length > 1 ? [] : s))
      }
      if (e.key === '!' || (e.shiftKey && e.key === '1')) fit()
    }
    const up = (e: KeyboardEvent): void => {
      if (e.code === 'Space') setSpace(false)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  })
}
