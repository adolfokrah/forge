import type { AgentStatus, SetupProgress } from '@shared/models'
import { detectAgents } from '@renderer/queries/agents'
import { useSetup } from '@renderer/stores/setup'
import { needsAccessText, readyText } from '../agent-access-text'

/** One AI's card: its install and sign-in progress, its status line, and setting it up. */
export function useAgentCard(agent: AgentStatus): {
  progress: SetupProgress | undefined
  login: SetupProgress | undefined
  signingIn: boolean
  installing: boolean
  status: string
  setUp: () => void
} {
  const { install } = useSetup()
  const progress = useSetup((s) => s.progress[agent.id])
  const loginKey =
    agent.id === 'claude' ? 'claude-login' : agent.id === 'codex' ? 'codex-login' : null
  const login = useSetup((s) => (loginKey ? s.progress[loginKey] : undefined))
  const signingIn = login?.state === 'waiting' || login?.state === 'failed'
  const installing = progress?.state === 'running'
  const status = !agent.installed
    ? agent.id === 'antigravity'
      ? 'Install Antigravity CLI (agy) from antigravity.google, then check again.'
      : 'Not set up. Forge downloads it from its maker once.'
    : agent.loggedIn === false
      ? needsAccessText(agent.id)
      : readyText(agent)
  const setUp = (): void => {
    if (agent.id === 'antigravity') {
      void detectAgents()
      return
    }
    void install(agent.id).then(detectAgents)
  }
  return { progress, login, signingIn, installing, status, setUp }
}
