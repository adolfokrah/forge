import { useCurrentModel } from '@renderer/queries/models'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'
import { fixRequest } from '@renderer/lib/fix-request'
import { useAiWorking } from './useAiWorking'

/**
 * "Let Forge fix this": hands a problem to the AI in the project's chat, so a person
 * never has to work out what to type. While a reply is running, the request waits in
 * the chat box instead.
 */
export function useAskForgeToFix(projectId: string): {
  askToFix: (problem: string, details?: string) => void
  canAsk: boolean
} {
  const model = useCurrentModel()
  const working = useAiWorking(projectId)
  const setDraft = useUi((s) => s.setDraft)
  const askToFix = (problem: string, details?: string): void => {
    const text = fixRequest(problem, details)
    if (!model || working) setDraft(text)
    else void useChat.getState().send(projectId, text, model.id)
  }
  return { askToFix, canAsk: !!model }
}
