import type { AgentStatus } from '@shared/models'
import { getUserEnv } from './shell-env'
import { detectClaude } from './claude/detect'
import { detectCodex } from './codex/detect'
import { e2eHome } from '../../lib/e2e'
import { managedDeepSeek } from './deepseek/install'
import { accountSignedIn } from './deepseek/signin'
import { detectAntigravity } from './antigravity/detect'
import { noteClaudeAccount } from './account-switch'

/** DeepSeek Harness, once Forge's copy is installed. */
async function detectDeepSeek(): Promise<AgentStatus> {
  const own = await managedDeepSeek()
  if (!own) return { id: 'deepseek', installed: false }
  return {
    id: 'deepseek',
    installed: true,
    path: own.launcher,
    version: own.version,
    loggedIn: await accountSignedIn(),
    account: null,
    plan: null,
    managed: true
  }
}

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
  const agents = await Promise.all([
    detectClaude(env),
    detectCodex(env),
    detectDeepSeek(),
    detectAntigravity(env)
  ])
  noteClaudeAccount(agents.find((a) => a.id === 'claude'))
  return agents
}
