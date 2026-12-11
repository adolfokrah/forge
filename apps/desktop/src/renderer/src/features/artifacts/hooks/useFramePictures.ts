import { unwrap } from '@renderer/lib/query'
import { artifactsApi } from '@renderer/queries/artifacts'
import { thumbnail, type Draft } from '@renderer/features/attachments/useAttachments'
import type { Rect, View } from '../types'

/**
 * Pictures of frames as they are on screen, and the chat chips made from them. Puts a
 * frame, or an element picked in one, into the chat box as a chip (with a picture of it),
 * like selecting on the Preview. The person then says what to change.
 */
export function useFramePictures({
  frameEls,
  viewNow
}: {
  frameEls: React.RefObject<Map<string, HTMLIFrameElement>>
  viewNow: React.RefObject<View>
}): {
  pictureOf: (frameId: string, rect: Rect | null) => Promise<Uint8Array | null>
  draftFor: (
    frameId: string,
    info: { selector: string; tag: string; text: string; html: string },
    image: Uint8Array | null
  ) => Promise<Draft>
} {
  /** A picture of a frame (rect null) or of a spot in it, as it is on screen now. */
  const pictureOf = async (frameId: string, rect: Rect | null): Promise<Uint8Array | null> => {
    const el = frameEls.current.get(frameId)
    if (!el) return null
    const r = el.getBoundingClientRect()
    const z = viewNow.current.z
    const box = rect
      ? { x: r.left + rect.x * z, y: r.top + rect.y * z, w: rect.w * z, h: rect.h * z }
      : { x: r.left, y: r.top, w: r.width, h: r.height }
    // Only what's on screen can be pictured.
    const x0 = Math.max(0, box.x),
      y0 = Math.max(0, box.y)
    const x1 = Math.min(window.innerWidth, box.x + box.w)
    const y1 = Math.min(window.innerHeight, box.y + box.h)
    if (x1 - x0 < 2 || y1 - y0 < 2) return null
    return unwrap(artifactsApi().capture({ x: x0, y: y0, width: x1 - x0, height: y1 - y0 })).catch(
      () => null
    )
  }
  /** The chip for a frame or an element in one: what the chat shows with the message. */
  const draftFor = async (
    frameId: string,
    info: { selector: string; tag: string; text: string; html: string },
    image: Uint8Array | null
  ): Promise<Draft> => {
    const bytes = image ?? new Uint8Array()
    const preview = image
      ? await thumbnail(new Blob([bytes as BlobPart], { type: 'image/png' }))
      : null
    return {
      id: crypto.randomUUID(),
      kind: 'element',
      preview,
      ...info,
      image: bytes,
      frame: frameId
    }
  }
  return { pictureOf, draftFor }
}
