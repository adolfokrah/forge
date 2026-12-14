import { run } from '../../../lib/process'
import { getUserEnv } from '../shell-env'
import { agentProgram } from '../locations'
import { progress } from '../../system/setup-progress'

/** Opens Antigravity's Google sign-in. The CLI owns the browser flow; Forge polls status. */
export async function startAntigravitySignIn(): Promise<void> {
  const prog = await agentProgram('antigravity', await getUserEnv())
  if (!prog) throw new Error('Install the Gemini CLI (agy) first.')
  // Don't hold the IPC open while the browser flow completes. The progress event lets
  // the account row and the setup card notice when it finishes.
  progress({
    target: 'antigravity-login',
    state: 'waiting',
    percent: null,
    message: 'Finish signing in in your browser…'
  })
  void run(prog.bin, ['login'], { env: prog.env, timeoutMs: 300_000 })
    .then((res) => {
      progress({
        target: 'antigravity-login',
        state: res.code === 0 ? 'done' : 'failed',
        percent: null,
        message: res.code === 0 ? 'Signed in.' : 'Google sign-in did not finish.'
      })
    })
    .catch(() => {
      progress({
        target: 'antigravity-login',
        state: 'failed',
        percent: null,
        message: 'Google sign-in did not finish.'
      })
    })
}

/** Signs out of the Antigravity CLI, clearing the keyring credentials. */
export async function signOutAntigravity(): Promise<void> {
  const prog = await agentProgram('antigravity', await getUserEnv())
  if (!prog) throw new Error('The Gemini CLI (agy) isn’t installed.')
  const res = await run(prog.bin, ['logout'], { env: prog.env, timeoutMs: 30_000 })
  if (res.code !== 0)
    throw new Error(res.stderr.trim() || res.stdout.trim() || 'Gemini didn’t sign out.')
}
