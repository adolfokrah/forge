import type { AgentStatus } from '@shared/models'
import { run } from '../../../lib/process'
import { findAgentBinary } from '../locations'

/** Antigravity CLI on this computer, and whether its Google account is signed in. */
export async function detectAntigravity(env: NodeJS.ProcessEnv): Promise<AgentStatus> {
  const path = await findAgentBinary('antigravity', env)
  if (!path) return { id: 'antigravity', installed: false }
  const [ver, status] = await Promise.all([
    run(path, ['--version'], { env, timeoutMs: 20_000 }),
    run(path, ['login', '--status'], { env, timeoutMs: 20_000 })
  ])
  const text = `${status.stdout}\n${status.stderr}`.trim()
  const signedIn = status.code === 0 && /signed in/i.test(text)
  const account = text.match(/Signed in as\s+(\S+)/i)?.[1] ?? null
  return {
    id: 'antigravity',
    installed: true,
    path,
    version: ver.stdout.trim().split('\n')[0] || null,
    loggedIn: signedIn ? true : /signed out|not signed in/i.test(text) ? false : null,
    account,
    plan: null,
    managed: false
  }
}
