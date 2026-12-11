import { createInterface } from 'readline'
import type { SetupProgress } from '@shared/models'
import { emit } from '../../lib/events'
import { spawnTool as spawn } from '../../lib/spawn'

// Progress of installs and sign-ins, sent to the setup screen as setup:progress events.

/** Sends one progress update to the setup screen. */
export const progress = (p: SetupProgress): void => emit('setup:progress', p)

/** Runs a command, streaming its output lines as progress messages. */
export function runWithProgress(
  target: SetupProgress['target'],
  file: string,
  args: string[],
  env: NodeJS.ProcessEnv,
  timeoutMs = 600_000,
  onStart: (proc: ReturnType<typeof spawn>) => void = () => {}
): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(file, args, { env, stdio: 'pipe' })
    onStart(proc)
    const timer = setTimeout(() => proc.kill(), timeoutMs)
    for (const s of [proc.stdout, proc.stderr]) {
      createInterface({ input: s }).on('line', (line) => {
        // Strip terminal color codes (ESC [ ... m) from installer output.
        const message = line
          .replace(new RegExp(String.fromCharCode(27) + '\\[[0-9;]*m', 'g'), '')
          .trim()
        if (message)
          progress({ target, state: 'running', percent: null, message: message.slice(0, 140) })
      })
    }
    proc.on('error', (e) => {
      clearTimeout(timer)
      reject(e)
    })
    proc.on('exit', (code) => {
      clearTimeout(timer)
      if (code === 0) resolve()
      else reject(new Error('The install did not finish. Please try again.'))
    })
  })
}
