import type { AgentStatus, SetupProgress } from '@shared/models'
import { loginTarget } from '@renderer/lib/agent-login'
import { detectAgents } from '@renderer/queries/agents'
import { useSetup } from '@renderer/stores/setup'
import { useHarnessInfo } from '@renderer/hooks/useHarnessInfo'
import { agentStatusText } from '../agent-access-text'

export interface AgentAccess {
  /** Its title in lists ("Gemini (Antigravity)"). */
  name: string
  /** Forge can build without it, so Setup marks it optional. */
  optional: boolean
  /** Its own tag in Setup instead of "Optional" ("Free, no account"), if it has one. */
  badge: string | null
  /** It reports plan usage (OpenCode doesn't), so its card shows the meters. */
  reportsUsage: boolean
  /** What to show under the AI while an install or sign-in is on its way. */
  progress: SetupProgress | undefined
  installing: boolean
  waiting: boolean
  /** Installed and usable (signed in or using a key). */
  ready: boolean
  /** Installed, but waiting for the person to sign in. */
  needsSignIn: boolean
  /** The base line: missing, signed out, or ready. */
  status: string
  /** Install the AI, or check again if it is already installed. */
  setUp: () => void
  /** Start the AI's own account sign-in. */
  signIn: () => void
}

/**
 * The one place the three sign-in surfaces read an AI's setup and account state
 * and start its sign-in. Keeping it here means the Welcome page, Settings and the
 * account menu show the same progress, errors and labels.
 */
export function useAgentAccess(agent: AgentStatus): AgentAccess {
  const info = useHarnessInfo(agent.id)
  const install = useSetup((s) => s.progress[agent.id])
  const login = useSetup((s) => s.progress[loginTarget(agent.id)])
  const installAgent = useSetup((s) => s.install)
  const signInAgent = useSetup((s) => s.signIn)
  const installing = install?.state === 'running'
  const waiting = login?.state === 'waiting'
  // Only the work that applies to this AI's current state: installing before it's
  // there, signing in when it's there but signed out. A stale failed sign-in must not
  // hide a ready AI.
  const progress = !agent.installed ? install : agent.loggedIn === false ? login : undefined
  const ready = agent.installed && agent.loggedIn !== false
  const needsSignIn = agent.installed && agent.loggedIn === false

  const setUp = (): void => {
    if (agent.installed) {
      detectAgents()
      return
    }
    void installAgent(agent.id).then(detectAgents)
  }

  return {
    name: info?.meta.name ?? agent.id,
    optional: !info?.meta.required,
    badge: info?.meta.badge ?? null,
    reportsUsage: !!info?.usage,
    progress,
    installing,
    waiting,
    ready,
    needsSignIn,
    status: agentStatusText(agent, info),
    setUp,
    signIn: () => void signInAgent(agent.id)
  }
}
