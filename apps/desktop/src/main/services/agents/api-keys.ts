import { clearSecret, loadSecret, saveSecret } from '../../lib/secure-store'
import { run } from '../../lib/process'
import { spawnTool as spawn } from '../../lib/spawn'

// The person's own API keys, the alternative to signing in with their Claude account or
// ChatGPT (which the programs do themselves, see toolchain.signIn).
//
// - Anthropic: kept in the Keychain and handed to Claude Code only, as ANTHROPIC_API_KEY.
// - OpenAI: given to Codex's own `codex login --with-api-key`, which stores it itself.

const ANTHROPIC = 'agents.anthropic-api-key'

export function validAnthropicKey(key: string): boolean {
  return /^sk-ant-[A-Za-z0-9_-]{20,}$/.test(key)
}

export function validOpenAiKey(key: string): boolean {
  return /^sk-[A-Za-z0-9_-]{20,}$/.test(key) && !key.startsWith('sk-ant-')
}

export function anthropicKey(): string | null {
  return loadSecret(ANTHROPIC)
}

export function setAnthropicKey(key: string | null): void {
  if (key === null) return clearSecret(ANTHROPIC)
  if (!validAnthropicKey(key))
    throw new Error('That doesn’t look like an Anthropic API key (sk-ant-…).')
  saveSecret(ANTHROPIC, key)
}

/** Signs Codex in with an OpenAI API key, through Codex's own login (key on stdin, never in args). */
export function codexApiKeyLogin(bin: string, env: NodeJS.ProcessEnv, key: string): Promise<void> {
  if (!validOpenAiKey(key)) throw new Error('That doesn’t look like an OpenAI API key (sk-…).')
  return new Promise((resolve, reject) => {
    const proc = spawn(bin, ['login', '--with-api-key'], { env, stdio: 'pipe' })
    const timer = setTimeout(() => proc.kill(), 30_000)
    proc.on('error', (e) => (clearTimeout(timer), reject(e)))
    proc.on('exit', (code) => {
      clearTimeout(timer)
      if (code === 0) resolve()
      else reject(new Error('Codex didn’t accept that key.'))
    })
    proc.stdin.end(key + '\n')
  })
}

/** Signs Codex out of whatever it's signed in with. */
export async function codexLogout(bin: string, env: NodeJS.ProcessEnv): Promise<void> {
  await run(bin, ['logout'], { env, timeoutMs: 10_000, input: 'y\n' })
}
