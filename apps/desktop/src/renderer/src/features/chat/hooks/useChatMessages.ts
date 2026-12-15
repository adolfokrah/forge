import type { ModelOption } from '@shared/models'
import { useCurrentModel } from '@renderer/queries/models'
import { useChat, type Message } from '@renderer/stores/chat'

const NO_MESSAGES: Message[] = []

/** The project's open chat, its messages, and the model the next message uses. */
export function useChatMessages(projectId: string): {
  chatId: string
  messages: Message[]
  model: ModelOption | null
} {
  const chatId = useChat((s) => s.currentChat[projectId] ?? '')
  const messages = useChat((s) => s.messages[chatId] ?? NO_MESSAGES)
  const model = useCurrentModel()
  return { chatId, messages, model }
}
