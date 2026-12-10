import type { AgentStatus } from '@shared/models'
import { run } from '../../../lib/process'
import { agentProgram } from '../locations'
import { billingSource } from '../agent-env'

/** The Anthropic key added in Forge, if any (loaded lazily: it needs the Keychain). */
async function forgeKey(): Promise<string | null> {
  try {
    return (await import('../api-keys')).anthropicKey()
  } catch {
    return null
  }
}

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

export async function detectClaude(userEnv: NodeJS.ProcessEnv): Promise<AgentStatus> {
  const prog = await agentProgram('claude', userEnv)
  if (!prog) return { id: 'claude', installed: false }
  const { bin: path, env } = prog

  const [ver, auth] = await Promise.all([
    run(path, ['--version'], { env }),
    run(path, ['auth', 'status', '--json'], { env })
  ])
  const billing = billingSource(env)
  const signedIn = parseAuthStatus(auth.stdout)
  return {
    id: 'claude',
    installed: true,
    path,
    version: parseVersion(ver.stdout),
    managed: prog.managed,
    billing,
    apiKey: !!env.ANTHROPIC_API_KEY && env.ANTHROPIC_API_KEY === (await forgeKey()),
    ...signedIn,
    // An API key or cloud provider works without a Claude account sign-in.
    loggedIn: billing === 'plan' ? signedIn.loggedIn : true
  }
}
