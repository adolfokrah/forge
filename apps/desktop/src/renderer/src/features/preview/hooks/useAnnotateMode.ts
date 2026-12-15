/**
 * Annotate: one mode for marking up the page. Pointing at elements (Select) and drawing
 * are its tools; the address bar's Annotate button starts drawing, or ends either.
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
  return {
    annotating: picking || drawing,
    // While pointing, the button finishes (or cancels) it, as Select's icon did.
    toggleAnnotate: () => (picking ? void pick() : setDrawing((d) => !d)),
    pointAt: () => {
      setDrawing(false)
      void pick()
    }
  }
}
