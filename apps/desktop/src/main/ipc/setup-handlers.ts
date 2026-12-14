import { ipcMain } from 'electron'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { detectTools, install } from '../services/system/toolchain'
import { signOutDeepSeek, startDeepseekSignIn } from '../services/agents/deepseek/signin'
import { signOutAntigravity, startAntigravitySignIn } from '../services/agents/antigravity/signin'
import { forgetAgentAccount } from '../services/agents/account-switch'
import {
  agentSignInInTerminal,
  clearAgentApiKey,
  setAgentApiKey,
  signOutAgent,
  startAgentSignIn
} from '../services/agents/sign-in'

const Target = z.enum(['git', 'node', 'claude', 'codex', 'deepseek', 'antigravity'])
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

  // The AI's own account sign-in (Claude account, ChatGPT, or DeepSeek's browser sign-in).
  ipcMain.handle('setup:sign-in', async (_e, agent: unknown) => {
    const a = z.enum(['claude', 'codex', 'deepseek', 'antigravity']).safeParse(agent)
    if (!a.success) return err('Unknown AI.', 'INVALID_AGENT')
    const id = a.data
    // A fresh sign-in may be a different account: never reuse the old account's chats or limits.
    forgetAgentAccount(id)
    if (id === 'deepseek')
      return toResult('SETUP_SIGN_IN_FAILED', async () => (await startDeepseekSignIn(), null))
    if (id === 'antigravity')
      return toResult('SETUP_SIGN_IN_FAILED', async () => (await startAntigravitySignIn(), null))
    return toResult('SETUP_SIGN_IN_FAILED', async () => (await startAgentSignIn(id), null))
  })

  // Signing out of the AI's own account (Claude, ChatGPT, or DeepSeek's harness home).
  ipcMain.handle('setup:sign-out', async (_e, agent: unknown) => {
    const a = z.enum(['claude', 'codex', 'deepseek', 'antigravity']).safeParse(agent)
    if (!a.success) return err('Unknown AI.', 'INVALID_AGENT')
    const id = a.data
    if (id === 'deepseek')
      return toResult('SETUP_SIGN_OUT_FAILED', async () => {
        await signOutDeepSeek()
        forgetAgentAccount(id)
        return null
      })
    if (id === 'antigravity')
      return toResult('SETUP_SIGN_OUT_FAILED', async () => {
        await signOutAntigravity()
        forgetAgentAccount(id)
        return null
      })
    return toResult('SETUP_SIGN_OUT_FAILED', async () => {
      await signOutAgent(id)
      forgetAgentAccount(id)
      return null
    })
  })

  // For when the browser can't call the program back: its own login in a terminal window.
  ipcMain.handle('setup:sign-in-terminal', async (_e, agent: unknown) => {
    const a = z.enum(['claude', 'codex']).safeParse(agent)
    if (!a.success) return err('Unknown AI.', 'INVALID_AGENT')
    forgetAgentAccount(a.data)
    return toResult('SETUP_SIGN_IN_FAILED', () => agentSignInInTerminal(a.data))
  })

  // An API key: Anthropic's for Claude (Keychain), OpenAI's for Codex (Codex's own login).
  ipcMain.handle('setup:api-key', async (_e, agent: unknown, key: unknown) => {
    const a = z.enum(['claude', 'codex']).safeParse(agent)
    if (!a.success) return err('Unknown AI.', 'INVALID_AGENT')
    if (key === null) {
      return toResult('SETUP_API_KEY_FAILED', async () => (await clearAgentApiKey(a.data), null))
    }
    const k = ApiKey.safeParse(key)
    if (!k.success) return err('Paste the whole key.', 'INVALID_KEY')
    return toResult(
      'SETUP_API_KEY_FAILED',
      async () => (await setAgentApiKey(a.data, k.data), null)
    )
  })
}
