import { useChat, type Message } from '@renderer/stores/chat'

const NO_MESSAGES: Message[] = []

/** The project's open chat and its messages. */
export function useChatMessages(projectId: string): { chatId: string; messages: Message[] } {
  const chatId = useChat((s) => s.currentChat[projectId] ?? '')
  const messages = useChat((s) => s.messages[chatId] ?? NO_MESSAGES)
  return { chatId, messages }
}
