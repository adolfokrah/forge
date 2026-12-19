import { useEffect } from 'react'
import type { Tool } from '../types'

/**
 * The dock's tool keys (V, H, N, D, F, Escape), Space held to move around and Z held to
 * zoom (like Figma), with ⌥ to zoom out. Zoom keys: useZoomShortcuts.
 */
export function useToolShortcuts({
  active,
  setSpace,
  setZoomHeld,
  setZoomOut,
  setTool,
  setGhost,
  setSelIds
}: {
  active: boolean
  setSpace: (held: boolean) => void
  setZoomHeld: (held: boolean) => void
  setZoomOut: (held: boolean) => void
  setTool: (t: Tool) => void
  setGhost: (g: { x: number; y: number } | null) => void
  setSelIds: React.Dispatch<React.SetStateAction<string[]>>
}): void {
  useEffect(() => {
    if (!active) return
    const down = (e: KeyboardEvent): void => {
      if (e.key === 'Alt') setZoomOut(true)
      const typing = (e.target as HTMLElement).closest('input, textarea, [contenteditable]')
      if (typing) return
      if (e.code === 'Space') setSpace(true)
      if (e.code === 'KeyZ' && !e.metaKey && !e.ctrlKey) setZoomHeld(true)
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
    }
    const up = (e: KeyboardEvent): void => {
      if (e.key === 'Alt') setZoomOut(false)
      if (e.code === 'Space') setSpace(false)
      if (e.code === 'KeyZ') setZoomHeld(false)
    }
    // Switching away while a key is held: it counts as let go.
    const letGo = (): void => {
      setSpace(false)
      setZoomHeld(false)
      setZoomOut(false)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', letGo)
    return () => {
      window.removeEventListener('blur', letGo)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  })
}
