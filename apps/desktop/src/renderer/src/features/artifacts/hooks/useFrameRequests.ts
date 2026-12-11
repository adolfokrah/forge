import { useState } from 'react'
import type { ArtifactFrame } from '@shared/models'
import { addElement } from '@renderer/features/attachments/useAttachments'
import type { Rect } from '../types'

/** Quick requests about frames: ask about one in the chat, phone and tablet versions, mix several. */
export function useFrameRequests({
  projectId,
  setTarget,
  setHint,
  pictureOf,
  askWith
}: {
  projectId: string
  setTarget: (projectId: string, target: 'artifacts') => void
  setHint: (hint: string | null) => void
  pictureOf: (frameId: string, rect: Rect | null) => Promise<Uint8Array | null>
  askWith: (list: { id: string; name: string }[], text: string) => Promise<void>
}): {
  askAbout: (f: ArtifactFrame) => void
  makeSizes: (f: ArtifactFrame) => void
  mixWhat: string
  setMixWhat: (text: string) => void
  mix: (list: ArtifactFrame[]) => void
} {
  /** Puts a whole frame in the chat box as a chip; the person asks about it there. */
  const frameChip = async (f: ArtifactFrame): Promise<void> => {
    const image = await pictureOf(f.id, null)
    await addElement(projectId, {
      selector: 'body',
      tag: 'frame',
      text: f.name,
      html: '',
      image: image ?? new Uint8Array(),
      frame: f.id
    })
    setTarget(projectId, 'artifacts')
    setHint('Frame added to your message. Ask about it in the chat.')
    setTimeout(() => setHint(null), 2500)
  }
  const askAbout = (f: ArtifactFrame): void => void frameChip(f)
  /** Phone and tablet versions of a frame, in its group, laid out for each width. */
  const makeSizes = (f: ArtifactFrame): void =>
    void askWith([f], 'Make phone and tablet versions of this frame.')

  /** Mix several frames into a new one, taking what the person says from each. */
  const [mixWhat, setMixWhat] = useState('')
  const mix = (list: ArtifactFrame[]): void => {
    void askWith(
      list,
      `Mix these into a new frame${mixWhat.trim() ? `: ${mixWhat.trim()}` : ': take the strongest parts of each'}.`
    )
    setMixWhat('')
  }
  return { askAbout, makeSizes, mixWhat, setMixWhat, mix }
}
