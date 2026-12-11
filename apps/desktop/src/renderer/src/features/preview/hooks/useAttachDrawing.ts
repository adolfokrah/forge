import { useState } from 'react'

/** Attaching the drawing: hides the toolbar first so the screenshot shows only the page. */
export function useAttachDrawing(
  commitText: () => void,
  onAttach: () => Promise<void>
): { capturing: boolean; attach: () => Promise<void> } {
  const [capturing, setCapturing] = useState(false)
  const attach = async (): Promise<void> => {
    commitText()
    setCapturing(true)
    // Let the toolbar disappear before the screenshot is taken.
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    await onAttach()
  }
  return { capturing, attach }
}
