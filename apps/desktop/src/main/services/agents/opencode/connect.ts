import { progress } from '../../system/setup-progress'
import { openTerminal } from '../terminal-login'
import { agentProgram } from '../locations'
import { getUserEnv } from '../shell-env'
import { clearOpencodeModels } from './models'
import { authChangedAt, loginArgs } from './providers'

// Connecting a model provider in OpenCode: its own sign-in runs in the computer's
// terminal, and Forge watches OpenCode's sign-ins until it changes (for up to 15 minutes),
// then reloads the model list.

let watching = false

/** Opens OpenCode's sign-in for a provider ('other': its full list) and waits for it. */
export async function connectProvider(id: string): Promise<{ opened: boolean; command: string }> {
  const args = loginArgs(id)
  if (!args) throw new Error('Forge doesn’t know that provider.')
  const prog = await agentProgram('opencode', await getUserEnv())
  if (!prog) throw new Error('Set up OpenCode first.')
  const before = await authChangedAt(prog.env)
  const result = await openTerminal(prog.bin, args, prog.env, 'Connect to OpenCode')
  progress({
    target: 'opencode-login',
    state: 'waiting',
    percent: null,
    message: result.opened
      ? 'Finish connecting in the terminal window…'
      : 'Run the command below in a terminal, then come back.'
  })
  if (watching) return result
  watching = true
  void (async () => {
    const end = Date.now() + 15 * 60_000
    try {
      while (Date.now() < end) {
        await new Promise((r) => setTimeout(r, 3000))
        if ((await authChangedAt(prog.env)) > before) {
          clearOpencodeModels()
          progress({
            target: 'opencode-login',
            state: 'done',
            percent: null,
            message: 'Connected.'
          })
          return
        }
      }
      progress({
        target: 'opencode-login',
        state: 'failed',
        percent: null,
        message: 'Nothing was connected. Try again when you’re ready.'
      })
    } finally {
      watching = false
    }
  })()
  return result
}
