import type { AgentStatus } from '@shared/models'
import { run } from '../../../lib/process'
import { agentProgram } from '../locations'

/** Antigravity CLI on this computer, and whether its Google account is signed in. */
export async function detectAntigravity(
  userEnv: NodeJS.ProcessEnv,
  opts: { allowInstalled?: boolean } = {}
): Promise<AgentStatus> {
  const prog = await agentProgram('antigravity', userEnv, opts)
  if (!prog) return { id: 'antigravity', installed: false }
  const { bin: path, env } = prog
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
    managed: prog.managed
  }
}
