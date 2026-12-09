import type { AgentStatus } from '@shared/models'
import { run } from '../../../lib/process'
import { findAgentBinary } from '../locations'
import { parseVersion } from '../claude/detect'

// `codex login status` prints e.g. "Logged in using ChatGPT" (verified on 0.159).
// Anything unclear reports `null` (unknown), never "signed out".
export async function detectCodex(env: NodeJS.ProcessEnv): Promise<AgentStatus> {
  const path = await findAgentBinary('codex', env)
  if (!path) return { id: 'codex', installed: false }

  const [ver, login] = await Promise.all([
    run(path, ['--version'], { env }),
    run(path, ['login', 'status'], { env })
  ])
  const text = `${login.stdout}\n${login.stderr}`.toLowerCase()
  const loggedIn = /not logged in|logged out/.test(text)
    ? false
    : /logged in/.test(text)
      ? true
      : null
  return {
    id: 'codex',
    installed: true,
    path,
    version: parseVersion(ver.stdout),
    loggedIn,
    account: null,
    plan: null
  }
}
