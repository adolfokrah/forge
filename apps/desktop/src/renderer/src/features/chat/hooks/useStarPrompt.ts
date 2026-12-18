import { openGitHubUrl } from '@renderer/queries/github'
import { useChat } from '@renderer/stores/chat'
import { useStarPromptStore } from '@renderer/stores/star-prompt'
import { FORGE_REPO_URL, builtSomethingSince } from '../lib/star-prompt'
import { useBackgroundTasks } from './useBackgroundTasks'

/** When this window opened: only a reply finished after it counts. */
const OPENED_AT = Date.now()

/**
 * The GitHub star card: shown once a reply in this session built something (changed a file
 * or made media), in any chat, and never again once the person picks Star on GitHub or Not
 * now. It steps aside while the open chat's background tasks show in the same corner.
 */
export function useStarPrompt(projectId: string): {
  open: boolean
  star: () => void
  later: () => void
} {
  const { asked, markAsked } = useStarPromptStore()
  // Any chat counts: a reply that finishes after the person switched chats still earns it.
  // Once answered, nothing is scanned (this runs as replies stream in).
  const built = useChat(
    (s) => !asked && Object.values(s.messages).some((list) => builtSomethingSince(list, OPENED_AT))
  )
  const busyCorner = useBackgroundTasks(projectId).length > 0
  return {
    open: !asked && built && !busyCorner,
    star: () => {
      markAsked()
      void openGitHubUrl(FORGE_REPO_URL)
    },
    later: markAsked
  }
}
