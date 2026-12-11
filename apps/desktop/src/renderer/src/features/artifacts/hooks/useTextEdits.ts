import { useState } from 'react'
import { useChat } from '@renderer/stores/chat'
import {
  addElement,
  toInputs,
  toSent,
  type Draft
} from '@renderer/features/attachments/useAttachments'
import type { TextEdit } from '../types'
import type { useChatLink } from './useChatLink'

/** Text retyped in frames: it waits here until it's sent to the AI or discarded. */
export function useTextEdits({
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
  edits: TextEdit[]
  setEdits: React.Dispatch<React.SetStateAction<TextEdit[]>>
  reloads: Record<string, number>
  sendEdits: () => Promise<void>
  discardEdits: () => void
} {
  const { setTarget, setDraft, model, replying } = chat
  // Inside the selected frame: picked elements go to the chat as chips; retyped text waits here.
  const [edits, setEdits] = useState<TextEdit[]>([])
  const [reloads, setReloads] = useState<Record<string, number>>({})
  /**
   * Retyped text goes to the AI like a pick: each text as a chip (its picture, with where
   * it is for the AI), and plain words in the message: Change “old” to “new”.
   */
  const sendEdits = async (): Promise<void> => {
    const list = edits
    setEdits([])
    const request = list.map((e) => `Change “${e.before}” to “${e.after}”.`).join('\n')
    const elements = list.map((e) => ({
      selector: e.selector,
      tag: 'text',
      text: e.before,
      html: '',
      frame: e.frame
    }))
    setTarget(projectId, 'artifacts')
    if (!model || replying) {
      for (const [i, el] of elements.entries())
        await addElement(projectId, { ...el, image: list[i].image ?? new Uint8Array() })
      setDraft(request)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    const drafts = await Promise.all(elements.map((el, i) => draftFor(el.frame, el, list[i].image)))
    void useChat
      .getState()
      .send(
        projectId,
        request,
        model.id,
        { inputs: toInputs(drafts), shown: toSent(drafts) },
        { target: 'artifacts' }
      )
  }
  const discardEdits = (): void => {
    const ids = new Set(edits.map((e) => e.frame))
    setEdits([])
    setReloads((r) =>
      Object.fromEntries([...Object.entries(r), ...[...ids].map((id) => [id, (r[id] ?? 0) + 1])])
    )
  }
  return { edits, setEdits, reloads, sendEdits, discardEdits }
}
