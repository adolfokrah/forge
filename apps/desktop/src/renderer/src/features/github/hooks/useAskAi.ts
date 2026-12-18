import { useCurrentModel } from '@renderer/queries/models'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'
import { useAiWorking } from '@renderer/hooks/useAiWorking'

/**
 * Sends a request to the AI in the project's chat. While a reply is running (or no model
 * is picked) it waits in the chat box instead, for the person to send.
 */
export function useAskAi(projectId: string): (text: string) => void {
  const model = useCurrentModel()
  const working = useAiWorking(projectId)
  const setDraft = useUi((s) => s.setDraft)
  return (text) => {
    if (!model || working) setDraft(text)
    else void useChat.getState().send(projectId, text, model.id)
  }
}
