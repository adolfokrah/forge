import { useEffect, useState } from 'react'
import { addElement } from '@renderer/features/attachments/useAttachments'
import {
  cancelPick,
  clearPick,
  finishPick,
  onPickBarAction,
  pickInPreview,
  setPickBar,
  resetPickCount,
  usePickCount
} from '@renderer/queries/preview'
import { rectOf } from '../lib/frame-rect'
import { pickCountText, pickedNote } from '../lib/preview-text'

/**
 * Select: click one or more parts of the site; they're attached to the next
 * message. Clicking the Select icon again attaches what's selected (or cancels).
 */
export function usePickParts(
  projectId: string,
  frame: React.RefObject<HTMLDivElement | null>,
  flash: (text: string) => void
): {
  picking: boolean
  pickedCount: number
  pick: () => Promise<void>
  clear: () => void
  cancel: () => void
  finish: () => void
} {
  const [picking, setPicking] = useState(false)
  // How many are selected so far, for the Done button: asked four times a second while picking.
  const pickedCount = usePickCount(projectId, picking)

  const pick = async (): Promise<void> => {
    if (picking) {
      void (pickedCount ? finishPick(projectId) : cancelPick(projectId))
      return
    }
    if (!frame.current) return
    resetPickCount(projectId)
    setPicking(true)
    const res = await pickInPreview(projectId, rectOf(frame.current), true)
    setPicking(false)
    if (!res.success) return flash(res.error.message)
    for (const el of res.data) await addElement(projectId, el)
    if (res.data.length) flash(pickedNote(res.data.length))
  }

  // The bar floats over the live preview (its own view in main): shown while picking,
  // with the count, in the app's theme; its buttons come back here.
  useEffect(() => {
    setPickBar({
      visible: picking,
      text: pickCountText(pickedCount),
      count: pickedCount,
      dark: document.documentElement.dataset.theme !== 'light'
    })
  }, [picking, pickedCount])
  useEffect(() => () => setPickBar({ visible: false, text: '', count: 0, dark: true }), [])
  useEffect(
    () =>
      onPickBarAction(({ action }) => {
        // Draw ends Select here; Annotate switches to drawing (useAnnotateMode).
        if (action === 'clear') void clearPick(projectId)
        else if (action === 'draw') void cancelPick(projectId)
        else if (action === 'cancel') void cancelPick(projectId)
        else void finishPick(projectId)
      }),
    [projectId]
  )

  // Escape cancels Select even when focus is in Forge, not in the site.
  useEffect(() => {
    if (!picking) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') void cancelPick(projectId)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [picking, projectId])

  return {
    picking,
    pickedCount,
    pick,
    clear: () => void clearPick(projectId),
    cancel: () => void cancelPick(projectId),
    finish: () => void finishPick(projectId)
  }
}
