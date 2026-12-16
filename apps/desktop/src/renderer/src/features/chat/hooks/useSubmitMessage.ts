import type { Effort, ModelOption } from '@shared/models'
import type { ChatTarget } from '@shared/ipc-types'
import { useChat } from '@renderer/stores/chat'
import type { Queued, useQueue } from '@renderer/stores/queue'
import { toSent, type useAttachments } from '@renderer/features/attachments/useAttachments'

/** Sends the chat box's message now, or queues it while a reply is still going. */
export function useSubmitMessage({
  projectId,
  text,
  setText,
  att,
  model,
  blocked,
  working,
  queued,
  queue,
  effort,
  planFirst,
  target,
  motionVideo
}: {
  projectId: string
  text: string
  setText: (text: string) => void
  att: ReturnType<typeof useAttachments>
  model: ModelOption | null
  blocked: boolean
  working: boolean
  queued: Queued[]
  queue: ReturnType<typeof useQueue.getState>
  effort: Effort
  planFirst: boolean
  target: ChatTarget
  motionVideo: string | undefined
}): { submit: () => void } {
  const send = useChat((s) => s.send)
  const submit = (): void => {
    const t = text.trim()
    if (!t || !model || blocked) return
    const inputs = att.toInputs()
    const shown = toSent(att.drafts)
    setText('')
    att.clear()
    if (working || queued.length)
      queue.add(projectId, {
        text: t,
        modelId: model.id,
        attachments: { inputs, shown },
        drafts: att.drafts,
        options: { effort, planFirst, target, motionVideo }
      })
    else
      void send(
        projectId,
        t,
        model.id,
        { inputs, shown },
        { effort, planFirst, target, motionVideo }
      )
  }
  return { submit }
}
