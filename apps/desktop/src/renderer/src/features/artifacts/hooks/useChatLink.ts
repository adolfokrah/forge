import { useCurrentModel } from '@renderer/queries/models'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'
import { useChatTarget } from '@renderer/features/chat/composerOptions'

/** The board's line to the chat: its box and target, the model, and how the last reply went. */
export function useChatLink(projectId: string): {
  setDraft: (text: string) => void
  setTarget: ReturnType<typeof useChatTarget.getState>['setTarget']
  model: ReturnType<typeof useCurrentModel>
  lastStatus: string | null
  replying: boolean
} {
  const setDraft = useUi((s) => s.setDraft)
  const setTarget = useChatTarget((s) => s.setTarget)
  const model = useCurrentModel()
  const chatId = useChat((s) => s.currentChat[projectId])
  const last = useChat((s) => (chatId ? s.messages[chatId]?.at(-1) : undefined))
  const lastStatus = last?.role === 'assistant' ? last.status : null
  const chatIdNow = useChat((s) => s.currentChat[projectId])
  const replying = useChat((s) => {
    const m = chatIdNow ? s.messages[chatIdNow]?.at(-1) : undefined
    return m?.role === 'assistant' && m.status === 'working'
  })
  return { setDraft, setTarget, model, lastStatus, replying }
}
