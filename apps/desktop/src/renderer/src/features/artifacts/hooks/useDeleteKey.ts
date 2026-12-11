import { useEffect } from 'react'
import type { ArtifactFrame } from '@shared/models'
import type { Sketch, Tool } from '../types'

/** Delete / Backspace deletes the selected frames (Undo brings them back). */
export function useDeleteKey({
  active,
  tool,
  sketch,
  setSketch,
  mark,
  setMark,
  frames,
  selIds,
  remove,
  removeFrames
}: {
  active: boolean
  tool: Tool
  sketch: Sketch | null
  setSketch: React.Dispatch<React.SetStateAction<Sketch | null>>
  mark: number | null
  setMark: (i: number | null) => void
  frames: ArtifactFrame[]
  selIds: string[]
  remove: (f: ArtifactFrame) => Promise<void>
  removeFrames: (list: ArtifactFrame[], label: string) => Promise<void>
}): void {
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent): void => {
      if (!(e.key === 'Delete' || e.key === 'Backspace')) return
      if ((e.target as HTMLElement).closest('input, textarea, [contenteditable]')) return
      // Drawing: the key deletes the picked line or label, never the frame.
      if (tool === 'draw' || sketch) {
        e.preventDefault()
        if (mark === null) return
        setSketch((s) => (s ? { ...s, strokes: s.strokes.filter((_, i) => i !== mark) } : s))
        setMark(null)
        return
      }
      const list = frames.filter((x) => selIds.includes(x.id))
      if (!list.length) return
      e.preventDefault()
      void (list.length === 1
        ? remove(list[0])
        : removeFrames(list, `Deleted ${list.length} frames`))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
}
