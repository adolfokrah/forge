import { rm } from 'fs/promises'
import { homedir } from 'os'
import { join } from 'path'
import { run } from '../../lib/process'
import { signIn, signInInTerminal } from '../system/agent-sign-in'
import { codexApiKeyLogin, codexLogout, setAnthropicKey } from './api-keys'
import { agentProgram } from './locations'
import { getUserEnv } from './shell-env'

// Signing the AI programs in: their own account sign-in, a terminal login, or an API key.

type SignInAgent = 'claude' | 'codex'

/** Starts the AI's own account sign-in (Claude account or ChatGPT) in the background. */
export async function startAgentSignIn(agent: SignInAgent): Promise<void> {
  const prog = await agentProgram(agent, await getUserEnv())
  if (!prog) throw new Error('Set it up first.')
  void signIn(agent, prog.bin, prog.env)
}

/** Signs the AI's own account out from its credential store, without a prompt. */
export async function signOutAgent(agent: SignInAgent): Promise<void> {
  const env = await getUserEnv()
  if (agent === 'claude') {
    // Claude Code keeps the account in the macOS Keychain; elsewhere in .credentials.json.
    if (process.platform === 'darwin')
      await run('security', ['delete-generic-password', '-s', 'Claude Code-credentials'], {
        timeoutMs: 5_000
      })
    const home = env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude')
    await rm(join(home, '.credentials.json'), { force: true })
    return
  }
  // Codex keeps the account in auth.json under CODEX_HOME (or ~/.codex).
  const home = env.CODEX_HOME || join(homedir(), '.codex')
  await rm(join(home, 'auth.json'), { force: true })
  await rm(join(home, 'auth.json.lock'), { force: true })
}

/** Opens the AI program's own login in a terminal window. */
export async function agentSignInInTerminal(
  agent: SignInAgent
): Promise<{ opened: boolean; command: string }> {
  const prog = await agentProgram(agent, await getUserEnv())
  if (!prog) throw new Error('Set it up first.')
  return signInInTerminal(agent, prog.bin, prog.env)
}

/** Removes the AI's API key: Claude's from the Keychain, Codex's through its own logout. */
export async function clearAgentApiKey(agent: SignInAgent): Promise<void> {
  if (agent === 'claude') setAnthropicKey(null)
  else {
    const prog = await agentProgram('codex', await getUserEnv())
    if (prog) await codexLogout(prog.bin, prog.env)
  }
}

/** Saves an API key: Anthropic's for Claude (Keychain), OpenAI's for Codex (Codex's own login). */
export async function setAgentApiKey(agent: SignInAgent, key: string): Promise<void> {
  if (agent === 'claude') setAnthropicKey(key)
  else {
    const prog = await agentProgram('codex', await getUserEnv())
    if (!prog) throw new Error('Set up Codex first.')
    await codexApiKeyLogin(prog.bin, prog.env, key)
  }
}
