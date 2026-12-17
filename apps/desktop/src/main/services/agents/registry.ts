import type { AgentStatus } from '@shared/models'
import { getUserEnv } from './shell-env'
import { e2eHome } from '../../lib/e2e'
import { HARNESSES, harnessFor } from './harnesses'

/** Every AI on this computer: installed, signed in, which account, and its ready line. */
export async function detectAgents(): Promise<AgentStatus[]> {
  return (await detectAll()).map(withReadyText)
}

/** Its harness's "Ready · …" line, on an installed AI. */
function withReadyText(status: AgentStatus): AgentStatus {
  if (!status.installed) return status
  const readyText = harnessFor(status.id).readyText?.(status)
  return readyText ? { ...status, readyText } : status
}

async function detectAll(): Promise<AgentStatus[]> {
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
  return Promise.all(HARNESSES.map((h) => h.detect(env)))
}
