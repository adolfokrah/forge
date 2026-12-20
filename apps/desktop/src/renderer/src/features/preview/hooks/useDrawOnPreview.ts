import { useState } from 'react'
import { MARKED_UP_NAME } from '@renderer/features/attachments/lib/drafts'
import { addImage } from '@renderer/features/attachments/useAttachments'
import { capturePreview } from '@renderer/queries/preview'
import { rectOf } from '../lib/frame-rect'

/** Draw: mark up the live page; the screenshot includes the drawing. */
export function useDrawOnPreview(
  projectId: string,
  frame: React.RefObject<HTMLDivElement | null>,
  flash: (text: string) => void
): {
  drawing: boolean
  setDrawing: React.Dispatch<React.SetStateAction<boolean>>
  attachDrawing: () => Promise<void>
} {
  const [drawing, setDrawing] = useState(false)

  const attachDrawing = async (): Promise<void> => {
    const stage = frame.current?.parentElement
    if (!stage) return
    const res = await capturePreview(projectId, rectOf(stage))
    setDrawing(false)
    if (!res.success) return flash(res.error.message)
    await addImage(
      projectId,
      MARKED_UP_NAME,
      new Blob([res.data as BlobPart], { type: 'image/png' })
    )
    flash('Added to your message. Now say what to change.')
  }

  return { drawing, setDrawing, attachDrawing }
}
