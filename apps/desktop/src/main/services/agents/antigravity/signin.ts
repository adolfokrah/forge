import { run } from '../../../lib/process'
import { getUserEnv } from '../shell-env'
import { agentProgram } from '../locations'
import { progress } from '../../system/setup-progress'
import { accountPickerEnv } from './account-picker'

/** One browser sign-in flow, cancelled when another replaces it or the AI signs out. */
interface Attempt {
  abort: AbortController
  done: Promise<void>
}

let active: Attempt | null = null

/** Stops a browser sign-in that is still waiting for the person, if there is one. */
export async function cancelAntigravitySignIn(): Promise<void> {
  const current = active
  if (!current) return
  current.abort.abort()
  await current.done.catch(() => undefined)
}

/** Opens Antigravity's Google sign-in. The CLI owns the browser flow; Forge polls status. */
export async function startAntigravitySignIn(): Promise<void> {
  // A second click (or one after the window reloaded while the first was still waiting)
  // must not be ignored: stop that browser flow and ask Google which account to use again.
  active?.abort.abort()
  const attempt: Attempt = { abort: new AbortController(), done: Promise.resolve() }
  active = attempt
  const done = doStartSignIn(attempt).finally(() => {
    if (active === attempt) active = null
  })
  attempt.done = done
  return done
}

async function doStartSignIn(attempt: Attempt): Promise<void> {
  const signal = attempt.abort.signal
  let cleanup: (() => Promise<void>) | null = null
  try {
    const prog = await agentProgram('antigravity', await getUserEnv())
    if (!prog) throw new Error('Gemini isn’t set up yet. Set it up in Settings › AI first.')
    if (signal.aborted) return
    const picker = await accountPickerEnv(prog.env).catch(() => null)
    cleanup = picker?.cleanup ?? null
    if (signal.aborted) return
    // The account picker makes Google's page ask which account to use, so signing out
    // and back in as someone else actually switches accounts.
    progress({
      target: 'antigravity-login',
      state: 'waiting',
      percent: null,
      message: 'Finish signing in in your browser…'
    })
    const res = await run(prog.bin, ['login'], {
      env: picker?.env ?? prog.env,
      timeoutMs: 300_000,
      signal
    })
    if (signal.aborted) return
    progress({
      target: 'antigravity-login',
      state: res.code === 0 ? 'done' : 'failed',
      percent: null,
      message: res.code === 0 ? 'Signed in.' : 'Google sign-in did not finish.'
    })
  } catch (e) {
    if (signal.aborted) return
    throw e
  } finally {
    await cleanup?.()
  }
}

/** Signs out of the Antigravity CLI, clearing the keyring credentials. */
export async function signOutAntigravity(): Promise<void> {
  // A browser sign-in still waiting would sign the account back in after this.
  await cancelAntigravitySignIn()
  const prog = await agentProgram('antigravity', await getUserEnv())
  if (!prog) throw new Error('Gemini isn’t set up on this computer.')
  const res = await run(prog.bin, ['logout'], { env: prog.env, timeoutMs: 30_000 })
  if (res.code !== 0)
    throw new Error(res.stderr.trim() || res.stdout.trim() || 'Gemini didn’t sign out.')
}
