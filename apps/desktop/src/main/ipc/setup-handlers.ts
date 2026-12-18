import { ipcMain } from 'electron'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { detectTools, install } from '../services/system/toolchain'
import type { HarnessAccount } from '@forge/harness'
import type { AgentId, Installable } from '@shared/models'
import { forgetAgentAccount } from '../services/agents/account-switch'
import { harnessFor, isHarnessId } from '../services/agents/harnesses'

/** Git, Node, or one of the AIs' own programs. */
const Target = z
  .string()
  .refine((t): t is Installable => t === 'git' || t === 'node' || isHarnessId(t))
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

  // The AI's own account sign-in (Claude account, ChatGPT, DeepSeek's or Google's browser sign-in).
  ipcMain.handle('setup:sign-in', async (_e, agent: unknown) => {
    const account = accountOf(agent)
    if (!account) return err('Unknown AI.', 'INVALID_AGENT')
    // A fresh sign-in may be a different account: never reuse the old account's chats or limits.
    forgetAgentAccount(agent as AgentId)
    return toResult('SETUP_SIGN_IN_FAILED', async () => (await account.signIn(), null))
  })

  // Signing out of the AI's own account.
  ipcMain.handle('setup:sign-out', async (_e, agent: unknown) => {
    const account = accountOf(agent)
    if (!account) return err('Unknown AI.', 'INVALID_AGENT')
    return toResult('SETUP_SIGN_OUT_FAILED', async () => {
      await account.signOut()
      forgetAgentAccount(agent as AgentId)
      return null
    })
  })

  // For when the browser can't call the program back: its own login in a terminal window.
  ipcMain.handle('setup:sign-in-terminal', async (_e, agent: unknown) => {
    const signIn = accountOf(agent)?.signInInTerminal
    if (!signIn) return err('Unknown AI.', 'INVALID_AGENT')
    forgetAgentAccount(agent as AgentId)
    return toResult('SETUP_SIGN_IN_FAILED', () => signIn())
  })

  // A model provider for an AI that connects many (OpenCode): its own sign-in, in a terminal.
  ipcMain.handle('setup:connect-provider', async (_e, agent: unknown, provider: unknown) => {
    const connect = accountOf(agent)?.connectProvider
    const id = z.string().max(80).safeParse(provider)
    if (!connect || !id.success) return err('Unknown AI.', 'INVALID_AGENT')
    return toResult('SETUP_SIGN_IN_FAILED', () => connect(id.data))
  })

  // An API key, for an AI that can bill one (Anthropic's for Claude, OpenAI's for Codex).
  ipcMain.handle('setup:api-key', async (_e, agent: unknown, key: unknown) => {
    const apiKey = accountOf(agent)?.apiKey
    if (!apiKey) return err('Unknown AI.', 'INVALID_AGENT')
    if (key === null) {
      return toResult('SETUP_API_KEY_FAILED', async () => (await apiKey.clear(), null))
    }
    const k = ApiKey.safeParse(key)
    if (!k.success) return err('Paste the whole key.', 'INVALID_KEY')
    return toResult('SETUP_API_KEY_FAILED', async () => (await apiKey.set(k.data), null))
  })
}

/** The account side of a known AI's harness, or null for an unknown id. */
function accountOf(agent: unknown): HarnessAccount | null {
  return isHarnessId(agent) ? (harnessFor(agent).account ?? null) : null
}
