import { useEffect } from 'react'
import { onPickBarAction } from '@renderer/queries/preview'

/**
 * Annotate: one mode for marking up the page. Pointing at elements (Select) and drawing
 * are its tools; the address bar's Annotate button starts with Select, or ends either.
 * Select's bar has Draw, and the drawing toolbar points at elements again.
 */
export function useAnnotateMode({
  picking,
  pick,
  drawing,
  setDrawing
}: {
  picking: boolean
  pick: () => Promise<void>
  drawing: boolean
  setDrawing: React.Dispatch<React.SetStateAction<boolean>>
}): { annotating: boolean; toggleAnnotate: () => void; pointAt: () => void } {
  // Draw on Select's bar (Select itself ends in usePickParts).
  useEffect(
    () =>
      onPickBarAction(({ action }) => {
        if (action === 'draw') setDrawing(true)
      }),
    [setDrawing]
  )
  return {
    annotating: picking || drawing,
    // While pointing, the button finishes (or cancels) it, as Select's icon did.
    toggleAnnotate: () => {
      if (picking) void pick()
      else if (drawing) setDrawing(false)
      else void pick()
    },
    pointAt: () => {
      setDrawing(false)
      void pick()
    }
  }
}
