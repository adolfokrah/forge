import type { ArtifactFrame } from '@shared/models'
import { useChat } from '@renderer/stores/chat'
import {
  addElement,
  toInputs,
  toSent,
  type Draft
} from '@renderer/features/attachments/useAttachments'
import type { Rect, Sketch, Tool } from '../types'
import type { useChatLink } from './useChatLink'

/**
 * Turn into design: the frame is brought fully into view, pictured with the drawing on
 * it, and sent to the AI as a chip with what to do.
 */
export function useSketchDesign({
  projectId,
  chat,
  sketch,
  setSketch,
  setMark,
  sketchAsk,
  setSketchAsk,
  shown,
  fit,
  setTool,
  setError,
  pictureOf,
  draftFor
}: {
  projectId: string
  chat: ReturnType<typeof useChatLink>
  sketch: Sketch | null
  setSketch: (s: Sketch | null) => void
  setMark: (i: number | null) => void
  sketchAsk: string
  setSketchAsk: (text: string) => void
  shown: ArtifactFrame[]
  fit: (list?: ArtifactFrame[]) => void
  setTool: (t: Tool) => void
  setError: (error: string | null) => void
  pictureOf: (frameId: string, rect: Rect | null) => Promise<Uint8Array | null>
  draftFor: (
    frameId: string,
    info: { selector: string; tag: string; text: string; html: string },
    image: Uint8Array | null
  ) => Promise<Draft>
}): { designFromSketch: () => Promise<void> } {
  const { setTarget, setDraft, model, replying } = chat
  const designFromSketch = async (): Promise<void> => {
    const f = shown.find((x) => x.id === sketch?.frame)
    if (!f || !sketch?.strokes.length) return
    // No selection box in the picture.
    setMark(null)
    fit([f])
    await new Promise((r) => setTimeout(r, 350))
    const image = await pictureOf(f.id, null)
    const draft = await draftFor(
      f.id,
      { selector: 'body', tag: 'drawing', text: `Sketch on ${f.name}`, html: '' },
      image
    )
    // The drawing stays on the frame until the AI has redesigned it.
    setSketch({ ...sketch, sent: f.version })
    setTool('select')
    const ask = sketchAsk.trim()
    setSketchAsk('')
    const request = ask || 'Turn my sketch into a design.'
    setTarget(projectId, 'artifacts')
    if (!model || replying) {
      await addElement(projectId, {
        selector: 'body',
        tag: 'drawing',
        text: `Sketch on ${f.name}`,
        html: '',
        image: image ?? new Uint8Array(),
        frame: f.id
      })
      setDraft(request)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    void useChat
      .getState()
      .send(
        projectId,
        request,
        model.id,
        { inputs: toInputs([draft]), shown: toSent([draft]) },
        { target: 'artifacts' }
      )
  }
  return { designFromSketch }
}
