import { shell } from 'electron'
import { createInterface } from 'node:readline'
import { getUserEnv } from '../shell-env'
import { progress, runWithProgress } from '../../system/setup-progress'
import { museProgram } from './program'
import { run } from '../../../lib/process'

// Muse's own sign-in: `muse login` prints Meta's device page with a code to approve.
// Without a terminal it only prints the link, so Forge opens it in the browser and
// shows the code; Forge never handles a token.

/** Meta's device sign-in page in a line `muse login` printed, if there is one. */
export function metaSignInUrl(line: string): string | null {
  const m = line.match(/https:\/\/auth\.meta\.com\/[^\s]*/)
  return m ? m[0] : null
}

let active: { kill: () => void } | null = null

/** Stops a browser sign-in that is still waiting for the person, if there is one. */
export function cancelMuseSignIn(): void {
  active?.kill()
  active = null
}

/** Opens Muse's sign-in in the browser; finishes when the person has approved the code. */
export async function startMuseSignIn(): Promise<void> {
  // A second click must not be ignored: stop the first sign-in and start again.
  cancelMuseSignIn()
  const prog = await museProgram(await getUserEnv())
  if (!prog) throw new Error('Muse isn’t set up yet. Set it up in Settings › AI first.')
  progress({
    target: 'muse-login',
    state: 'waiting',
    percent: null,
    message: 'Approve the code in your browser…'
  })
  let mine: { kill: () => void } | null = null
  try {
    await runWithProgress('muse-login', prog.bin, ['login'], prog.env, 600_000, (proc) => {
      mine = { kill: () => proc.kill() }
      active = mine
      let opened = false
      if (proc.stdout)
        createInterface({ input: proc.stdout }).on('line', (line) => {
          const url = metaSignInUrl(line)
          if (url && !opened) {
            opened = true
            void shell.openExternal(url)
          }
        })
    })
    progress({ target: 'muse-login', state: 'done', percent: null, message: 'Signed in.' })
  } catch {
    // Stopped for a newer attempt: that one reports.
    if (active !== mine) return
    progress({
      target: 'muse-login',
      state: 'failed',
      percent: null,
      message: 'Muse sign-in did not finish. You can also sign in in a terminal.'
    })
  } finally {
    if (active === mine) active = null
  }
}

/** Signs out of Muse, removing its saved Meta sign-in (META_API_KEY is left alone). */
export async function signOutMuse(): Promise<void> {
  cancelMuseSignIn()
  const prog = await museProgram(await getUserEnv())
  if (!prog) throw new Error('Muse isn’t set up on this computer.')
  await run(prog.bin, ['logout'], { env: prog.env, timeoutMs: 20_000 })
}
