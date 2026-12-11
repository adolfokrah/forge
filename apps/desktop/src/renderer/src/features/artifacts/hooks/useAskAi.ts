import { useChat } from '@renderer/stores/chat'
import {
  addElement,
  toInputs,
  toSent,
  type Draft
} from '@renderer/features/attachments/useAttachments'
import type { Rect } from '../types'
import type { useChatLink } from './useChatLink'

/** Sends a request about the board to the AI (Artifacts mode), or leaves it in the chat box while a reply runs. */
export function useAskAi({
  projectId,
  chat,
  setError,
  pictureOf,
  draftFor
}: {
  projectId: string
  chat: ReturnType<typeof useChatLink>
  setError: (error: string | null) => void
  pictureOf: (frameId: string, rect: Rect | null) => Promise<Uint8Array | null>
  draftFor: (
    frameId: string,
    info: { selector: string; tag: string; text: string; html: string },
    image: Uint8Array | null
  ) => Promise<Draft>
}): {
  ask: (text: string) => void
  askWith: (
    list: { id: string; name: string }[],
    text: string,
    pictures?: boolean,
    extra?: (Parameters<typeof addElement>[1] & { frame: string })[]
  ) => Promise<void>
} {
  const { setTarget, setDraft, model, replying } = chat
  /** Sends a request to the AI now, or leaves it in the chat box while a reply runs. */
  const ask = (text: string): void => {
    setTarget(projectId, 'artifacts')
    if (!model || replying) {
      setDraft(text)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    void useChat.getState().send(projectId, text, model.id, undefined, { target: 'artifacts' })
  }
  /**
   * Sends a short request with frames as chips (each with its picture; the file path
   * travels in the chip for the AI), like picking on the Preview. Extra chips (an image)
   * can ride along.
   */
  const askWith = async (
    list: { id: string; name: string }[],
    text: string,
    pictures = true,
    extra: (Parameters<typeof addElement>[1] & { frame: string })[] = []
  ): Promise<void> => {
    const elements = [
      ...(await Promise.all(
        list.map(async (f) => ({
          selector: 'body',
          tag: 'frame',
          text: f.name,
          html: '',
          frame: f.id,
          image: (pictures ? await pictureOf(f.id, null) : null) ?? new Uint8Array()
        }))
      )),
      ...extra
    ]
    setTarget(projectId, 'artifacts')
    if (!model || replying) {
      for (const el of elements) await addElement(projectId, el)
      setDraft(text)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    const drafts = await Promise.all(
      elements.map((el) => draftFor(el.frame, el, el.image.length ? el.image : null))
    )
    void useChat
      .getState()
      .send(
        projectId,
        text,
        model.id,
        { inputs: toInputs(drafts), shown: toSent(drafts) },
        { target: 'artifacts' }
      )
  }
  return { ask, askWith }
}
