import { ipcMain } from 'electron'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { detectTools, install, signIn, signInInTerminal } from '../services/system/toolchain'
import { getUserEnv } from '../services/agents/shell-env'
import { agentProgram } from '../services/agents/locations'
import { codexApiKeyLogin, codexLogout, setAnthropicKey } from '../services/agents/api-keys'

const Target = z.enum(['git', 'node', 'claude', 'codex'])
const ApiKey = z.string().trim().min(20).max(300)

export function registerSetupHandlers(): void {
  ipcMain.handle('setup:tools', () => toResult('SETUP_TOOLS_FAILED', detectTools))

  // Installs run in the background; progress arrives as setup:progress events.
  ipcMain.handle('setup:install', async (_e, target: unknown) => {
    const t = Target.safeParse(target)
    if (!t.success) return err('Unknown tool.', 'INVALID_TOOL')
    void install(t.data)
    return toResult('SETUP_INSTALL_FAILED', async () => null)
  })

  // The AI's own account sign-in (Claude account or ChatGPT), see toolchain.signIn.
  ipcMain.handle('setup:sign-in', async (_e, agent: unknown) => {
    const a = z.enum(['claude', 'codex']).safeParse(agent)
    if (!a.success) return err('Unknown AI.', 'INVALID_AGENT')
    return toResult('SETUP_SIGN_IN_FAILED', async () => {
      const prog = await agentProgram(a.data, await getUserEnv())
      if (!prog) throw new Error('Set it up first.')
      void signIn(a.data, prog.bin, prog.env)
      return null
    })
  })

  // For when the browser can't call the program back: its own login in a terminal window.
  ipcMain.handle('setup:sign-in-terminal', async (_e, agent: unknown) => {
    const a = z.enum(['claude', 'codex']).safeParse(agent)
    if (!a.success) return err('Unknown AI.', 'INVALID_AGENT')
    return toResult('SETUP_SIGN_IN_FAILED', async () => {
      const prog = await agentProgram(a.data, await getUserEnv())
      if (!prog) throw new Error('Set it up first.')
      return signInInTerminal(a.data, prog.bin, prog.env)
    })
  })

  // An API key: Anthropic's for Claude (Keychain), OpenAI's for Codex (Codex's own login).
  ipcMain.handle('setup:api-key', async (_e, agent: unknown, key: unknown) => {
    const a = z.enum(['claude', 'codex']).safeParse(agent)
    if (!a.success) return err('Unknown AI.', 'INVALID_AGENT')
    if (key === null) {
      return toResult('SETUP_API_KEY_FAILED', async () => {
        if (a.data === 'claude') setAnthropicKey(null)
        else {
          const prog = await agentProgram('codex', await getUserEnv())
          if (prog) await codexLogout(prog.bin, prog.env)
        }
        return null
      })
    }
    const k = ApiKey.safeParse(key)
    if (!k.success) return err('Paste the whole key.', 'INVALID_KEY')
    return toResult('SETUP_API_KEY_FAILED', async () => {
      if (a.data === 'claude') setAnthropicKey(k.data)
      else {
        const prog = await agentProgram('codex', await getUserEnv())
        if (!prog) throw new Error('Set up Codex first.')
        await codexApiKeyLogin(prog.bin, prog.env, k.data)
      }
      return null
    })
  })
}
