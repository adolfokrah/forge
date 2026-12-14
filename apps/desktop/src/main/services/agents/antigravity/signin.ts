import { run } from '../../../lib/process'
import { getUserEnv } from '../shell-env'
import { agentProgram } from '../locations'

/** Opens Antigravity's Google sign-in. The CLI owns the browser flow; Forge polls status. */
export async function startAntigravitySignIn(): Promise<void> {
  const prog = await agentProgram('antigravity', await getUserEnv())
  if (!prog) throw new Error('Install Antigravity CLI (agy) first.')
  // Don't hold the IPC open while the browser flow completes; the card's Check again
  // reads `agy login --status`.
  void run(prog.bin, ['login'], { env: prog.env, timeoutMs: 300_000 })
}

/** Signs out of the Antigravity CLI, clearing the keyring credentials. */
export async function signOutAntigravity(): Promise<void> {
  const prog = await agentProgram('antigravity', await getUserEnv())
  if (!prog) throw new Error('Antigravity CLI isn’t installed.')
  const res = await run(prog.bin, ['logout'], { env: prog.env, timeoutMs: 30_000 })
  if (res.code !== 0)
    throw new Error(res.stderr.trim() || res.stdout.trim() || 'Antigravity didn’t sign out.')
}
