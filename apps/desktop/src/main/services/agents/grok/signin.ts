import { run } from '../../../lib/process'
import { getUserEnv } from '../shell-env'
import { progress } from '../../system/setup-progress'
import { grokProgram } from './program'

// Grok's own sign-in: `grok login` opens grok.com in the browser and takes the answer on
// its own local callback. Forge only starts it and shows its progress.

let active: AbortController | null = null

/** Stops a browser sign-in that is still waiting for the person, if there is one. */
export function cancelGrokSignIn(): void {
  active?.abort()
  active = null
}

/** Opens Grok's sign-in in the browser; finishes when the person has signed in. */
export async function startGrokSignIn(): Promise<void> {
  // A second click must not be ignored: stop the first browser flow and start again.
  cancelGrokSignIn()
  const attempt = new AbortController()
  active = attempt
  try {
    const prog = await grokProgram(await getUserEnv())
    if (!prog) throw new Error('Grok isn’t set up yet. Set it up in Settings › AI first.')
    progress({
      target: 'grok-login',
      state: 'waiting',
      percent: null,
      message: 'Finish signing in in your browser…'
    })
    const res = await run(prog.bin, ['login'], {
      env: prog.env,
      timeoutMs: 300_000,
      signal: attempt.signal
    })
    if (attempt.signal.aborted) return
    progress({
      target: 'grok-login',
      state: res.code === 0 ? 'done' : 'failed',
      percent: null,
      message: res.code === 0 ? 'Signed in.' : 'Grok sign-in did not finish.'
    })
  } finally {
    if (active === attempt) active = null
  }
}

/** Signs out of Grok, clearing its saved sign-in. */
export async function signOutGrok(): Promise<void> {
  cancelGrokSignIn()
  const prog = await grokProgram(await getUserEnv())
  if (!prog) throw new Error('Grok isn’t set up on this computer.')
  await run(prog.bin, ['logout'], { env: prog.env, timeoutMs: 20_000 })
}
