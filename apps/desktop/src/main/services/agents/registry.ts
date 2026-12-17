import type { AgentStatus } from '@shared/models'
import { getUserEnv } from './shell-env'
import { e2eHome } from '../../lib/e2e'
import { HARNESSES } from './harnesses'
import { noteClaudeAccount } from './account-switch'

export async function detectAgents(): Promise<AgentStatus[]> {
  // End-to-end tests (lib/e2e.ts) see a signed-in Claude Code without running one.
  if (e2eHome())
    return [
      {
        id: 'claude',
        installed: true,
        path: '/e2e/claude',
        version: null,
        loggedIn: true,
        account: null,
        plan: null
      },
      { id: 'codex', installed: false }
    ]
  const env = await getUserEnv()
  const agents: AgentStatus[] = await Promise.all(HARNESSES.map((h) => h.detect(env)))
  noteClaudeAccount(agents.find((a) => a.id === 'claude'))
  return agents
}
