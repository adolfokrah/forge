import type { AgentStatus } from '@shared/models'
import { run } from '../../../lib/process'
import { findAgentBinary } from '../locations'

/** `claude --version` prints e.g. "2.1.284 (Claude Code)". */
export function parseVersion(stdout: string): string | null {
  return stdout.match(/\d+\.\d+\.\d+/)?.[0] ?? null
}

interface ClaudeAuthStatus {
  loggedIn?: boolean
  email?: string
  subscriptionType?: string
}

/** Parses `claude auth status --json`. */
export function parseAuthStatus(stdout: string): {
  loggedIn: boolean | null
  account: string | null
  plan: string | null
} {
  try {
    const s = JSON.parse(stdout) as ClaudeAuthStatus
    return {
      loggedIn: typeof s.loggedIn === 'boolean' ? s.loggedIn : null,
      account: s.email ?? null,
      plan: s.subscriptionType ?? null
    }
  } catch {
    return { loggedIn: null, account: null, plan: null }
  }
}

export async function detectClaude(env: NodeJS.ProcessEnv): Promise<AgentStatus> {
  const path = await findAgentBinary('claude', env)
  if (!path) return { id: 'claude', installed: false }

  const [ver, auth] = await Promise.all([
    run(path, ['--version'], { env }),
    run(path, ['auth', 'status', '--json'], { env })
  ])
  return {
    id: 'claude',
    installed: true,
    path,
    version: parseVersion(ver.stdout),
    ...parseAuthStatus(auth.stdout)
  }
}
