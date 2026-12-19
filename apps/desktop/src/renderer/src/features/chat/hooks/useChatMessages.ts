import type { ModelOption } from '@shared/models'
import { modelSwitches } from '@renderer/lib/chat-messages'
import { useModelOptions } from '@renderer/queries/models'
import { useHarnesses } from '@renderer/queries/harnesses'
import { useChat, type Message } from '@renderer/stores/chat'
import { switchLabel } from '../lib/switch-label'
import { useChatPrefs } from './useChatPrefs'

const NO_MESSAGES: Message[] = []

/**
 * The project's open chat, its messages, the model the next message uses, and the
 * "Switched to …" line above each reply written by another model than the one before.
 */
export function useChatMessages(projectId: string): {
  chatId: string
  messages: Message[]
  model: ModelOption | null
  switchedTo: (index: number) => string | null
} {
  const chatId = useChat((s) => s.currentChat[projectId] ?? '')
  const messages = useChat((s) => s.messages[chatId] ?? NO_MESSAGES)
  const { model } = useChatPrefs(projectId)
  const { options } = useModelOptions()
  const harnesses = useHarnesses()
  const switches = modelSwitches(messages)
  return {
    chatId,
    messages,
    model,
    switchedTo: (index) => {
      const id = switches.get(index)
      return id ? switchLabel(id, options, harnesses) : null
    }
  }
}
