import { openGitHubUrl } from '@renderer/queries/github'
import { useChat } from '@renderer/stores/chat'
import { useStarPromptStore } from '@renderer/stores/star-prompt'
import { FORGE_REPO_URL, builtSomethingSince } from '../lib/star-prompt'

/** When this window opened: only a reply finished after it counts. */
const OPENED_AT = Date.now()

/**
 * The GitHub star card: shown once, right after the first reply in this session that built
 * something (changed a file or made media), and never again once the person picks Star on GitHub or Not now.
 */
export function useStarPrompt(projectId: string): {
  open: boolean
  star: () => void
  later: () => void
} {
  const { asked, markAsked } = useStarPromptStore()
  const finished = useChat((s) =>
    builtSomethingSince(s.messages[s.currentChat[projectId] ?? ''], OPENED_AT)
  )
  return {
    open: !asked && finished,
    star: () => {
      markAsked()
      void openGitHubUrl(FORGE_REPO_URL)
    },
    later: markAsked
  }
}
