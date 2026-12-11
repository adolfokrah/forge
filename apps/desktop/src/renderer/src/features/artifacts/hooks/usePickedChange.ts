import { useState } from 'react'
import { useChat } from '@renderer/stores/chat'
import {
  addElement,
  toInputs,
  toSent,
  type Draft
} from '@renderer/features/attachments/useAttachments'
import type { Picked } from '../types'
import type { useChatLink } from './useChatLink'

/** An element picked in a frame, and the "change this" request sent about it. */
export function usePickedChange({
  projectId,
  chat,
  setError,
  draftFor
}: {
  projectId: string
  chat: ReturnType<typeof useChatLink>
  setError: (error: string | null) => void
  draftFor: (
    frameId: string,
    info: { selector: string; tag: string; text: string; html: string },
    image: Uint8Array | null
  ) => Promise<Draft>
}): {
  picked: Picked | null
  setPicked: (p: Picked | null) => void
  askChange: (p: Picked, request: string) => Promise<void>
} {
  const { setTarget, setDraft, model, replying } = chat
  const [picked, setPicked] = useState<Picked | null>(null)
  /** Sends "change this" with the picked element as a chip (picture + where it is), not pasted HTML. */
  const askChange = async (p: Picked, request: string): Promise<void> => {
    setPicked(null)
    const draft = await draftFor(p.frame, p, p.image)
    setTarget(projectId, 'artifacts')
    if (!model || replying) {
      // A reply is running: the chip and the words wait in the chat box.
      await addElement(projectId, { ...p, image: p.image ?? new Uint8Array() })
      setDraft(request)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    void useChat
      .getState()
      .send(
        projectId,
        request.trim(),
        model.id,
        { inputs: toInputs([draft]), shown: toSent([draft]) },
        { target: 'artifacts' }
      )
  }
  return { picked, setPicked, askChange }
}
