import { useChatTarget } from '@renderer/features/chat/composerOptions'
import { useUi } from '@renderer/stores/ui'

/** Puts a starting idea in the chat box (showing the chat if it's hidden); messages go to Motion. */
export function useMotionIdeas(projectId: string): { startWithIdea: (text: string) => void } {
  const { setDraft, chatHidden, toggleChat } = useUi()
  const setTarget = useChatTarget((s) => s.setTarget)
  return {
    startWithIdea: (text) => {
      setTarget(projectId, 'motion')
      if (chatHidden) toggleChat()
      setDraft(text)
    }
  }
}
