import type { GitHubSync, HostingStatus } from '@shared/models'
import { useChat } from '@renderer/stores/chat'
import { useGitHubStatus } from '@renderer/queries/github'
import { useHostingStatus } from '@renderer/queries/hosting'
import { defaultAgent, useAgentList } from '@renderer/queries/agents'

/** The open project at a glance: GitHub, the live site, and the AI while it writes. */
export function useProjectGlance(projectId: string): {
  gh: GitHubSync | undefined
  site: HostingStatus['site'] | undefined
  writing: boolean
  name: string
} {
  const { status: gh } = useGitHubStatus(projectId)
  const site = useHostingStatus(projectId)?.site
  const { agents } = useAgentList()
  const agent = defaultAgent(agents)
  const writing = useChat((st) => {
    const last = (st.messages[st.currentChat[projectId]] ?? []).at(-1)
    return last?.role === 'assistant' && last.status === 'working'
  })
  const name = agent?.id === 'codex' ? 'Codex' : 'Claude'
  return { gh, site, writing, name }
}
