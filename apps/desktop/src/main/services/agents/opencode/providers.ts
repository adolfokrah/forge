import { readFile, stat } from 'fs/promises'
import { homedir } from 'os'
import { join } from 'path'
import type { ProviderOption } from '@forge/harness'

// The model providers Forge offers to connect in OpenCode: subscriptions people may
// already pay for first, then pay-per-use API keys. OpenCode does the sign-in itself, in
// a terminal (Forge never sees a key or a password); anything else is under "Other".

interface Provider extends ProviderOption {
  /** OpenCode's provider id (models.dev). */
  provider: string
  /** OpenCode's sign-in method label, when it has more than one. */
  method?: string
}

export const PROVIDERS: Provider[] = [
  {
    id: 'chatgpt',
    provider: 'openai',
    method: 'ChatGPT Pro/Plus (browser)',
    label: 'ChatGPT Plus or Pro',
    kind: 'plan',
    note: 'Sign in with ChatGPT'
  },
  {
    id: 'copilot',
    provider: 'github-copilot',
    method: 'GitHub.com (Public)',
    label: 'GitHub Copilot',
    kind: 'plan',
    note: 'Needs Copilot Chat'
  },
  {
    id: 'opencode-go',
    provider: 'opencode-go',
    label: 'OpenCode Go',
    kind: 'plan',
    note: 'From $10 a month'
  },
  { id: 'kimi', provider: 'kimi-code-plan-global', label: 'Kimi For Coding', kind: 'plan' },
  { id: 'glm', provider: 'zai-coding-plan', label: 'Z.AI Coding Plan (GLM)', kind: 'plan' },
  { id: 'minimax', provider: 'minimax-coding-plan', label: 'MiniMax Token Plan', kind: 'plan' },
  {
    id: 'openrouter',
    provider: 'openrouter',
    label: 'OpenRouter',
    kind: 'key',
    note: 'Hundreds of models'
  },
  {
    id: 'openai-key',
    provider: 'openai',
    method: 'Manually enter API Key',
    label: 'OpenAI API',
    kind: 'key'
  },
  { id: 'anthropic', provider: 'anthropic', label: 'Anthropic API', kind: 'key' },
  { id: 'google', provider: 'google', label: 'Google Gemini API', kind: 'key' },
  { id: 'deepseek', provider: 'deepseek', label: 'DeepSeek API', kind: 'key' },
  { id: 'moonshot', provider: 'moonshotai', label: 'Moonshot (Kimi) API', kind: 'key' },
  { id: 'groq', provider: 'groq', label: 'Groq', kind: 'key' },
  { id: 'mistral', provider: 'mistral', label: 'Mistral', kind: 'key' }
]

/** OpenCode's arguments to sign in to a provider: a listed one, or its own full list. */
export function loginArgs(id: string): string[] | null {
  if (id === 'other') return ['providers', 'login']
  const p = PROVIDERS.find((x) => x.id === id)
  if (!p) return null
  return [
    'providers',
    'login',
    '--provider',
    p.provider,
    ...(p.method ? ['--method', p.method] : [])
  ]
}

/** Where OpenCode keeps its sign-ins (`auth.json` in its data folder). */
export function authFile(env: Record<string, string | undefined>): string {
  const data = env.XDG_DATA_HOME || join(homedir(), '.local', 'share')
  return join(data, 'opencode', 'auth.json')
}

/** The providers connected in OpenCode, by id (only the ids: Forge never reads the keys). */
export async function connectedProviders(
  env: Record<string, string | undefined>
): Promise<string[]> {
  try {
    const auth = JSON.parse(await readFile(authFile(env), 'utf-8')) as Record<string, unknown>
    return Object.keys(auth).sort()
  } catch {
    return []
  }
}

/** When OpenCode's sign-ins last changed (0 when there are none yet). */
export async function authChangedAt(env: Record<string, string | undefined>): Promise<number> {
  return (await stat(authFile(env)).catch(() => null))?.mtimeMs ?? 0
}

/** Readable names for connected providers: "OpenAI, OpenRouter". */
export function providerNames(ids: string[]): string {
  const name = (id: string): string =>
    PROVIDERS.find((p) => p.provider === id)?.label.replace(/ \(.*\)$/, '') ??
    id.replace(/(^|-)(\w)/g, (_m, sep: string, c: string) => (sep ? ' ' : '') + c.toUpperCase())
  return [...new Set(ids.map(name))].join(', ')
}
