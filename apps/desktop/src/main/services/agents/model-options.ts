import type { AgentStatus, ModelOption } from '@shared/models'
import type { ClaudeModelInfo } from './claude/initialize'

// Model picker entries from what each AI reports (models.ts asks them). Kept free of
// Electron and of the AIs themselves, so it's tested on its own (models.test.ts).

export const CLAUDE_FALLBACK: ClaudeModelInfo[] = [
  { value: 'default', displayName: 'Default (recommended)' },
  { value: 'opus', displayName: 'Opus' },
  { value: 'sonnet', displayName: 'Sonnet' },
  { value: 'haiku', displayName: 'Haiku' }
]

export interface CodexModel {
  id: string
  displayName: string
  hidden: boolean
  isDefault?: boolean
}

export function unavailableNote(agent: AgentStatus | undefined, product: string): string | null {
  if (!agent?.installed) return `Set up ${product} in Settings › AI to use these models`
  if (agent.loggedIn === false)
    return `Give Forge access to ${product} in Settings › AI to use these models`
  return null
}

/** A Claude model's name in the picker: "Claude Opus 5.5", or "Claude · Default (Fable 5.1)". */
export function claudeLabel(m: ClaudeModelInfo): string {
  // Claude describes its default as "Opus 5.5 · Best for everyday, complex tasks": the
  // model's name is enough for the picker.
  const name = m.description?.split(' · ')[0].trim()
  if (m.value === 'default') return `Claude · Default${name ? ` (${name})` : ''}`
  return `Claude ${m.displayName}`
}

/** Claude's models as picker entries (its own list, or the fallback), its default first. */
export function claudeOptions(
  agent: AgentStatus | undefined,
  models: ClaudeModelInfo[] = CLAUDE_FALLBACK
): ModelOption[] {
  const note = unavailableNote(agent, 'Claude')
  const list = models.length ? models : CLAUDE_FALLBACK
  const sorted = [
    ...list.filter((m) => m.value === 'default'),
    ...list.filter((m) => m.value !== 'default')
  ]
  return sorted.map((m) => ({
    id: m.value,
    label: claudeLabel(m),
    family: 'claude',
    agent: 'claude',
    available: note === null,
    note
  }))
}

/** Whether a model id is one of Codex's (GPT) rather than Claude's. */
export function isGptModel(id: string): boolean {
  return gptIds.has(id) || /^(gpt|o\d|codex)/i.test(id)
}
export const gptIds = new Set<string>()

/** DeepSeek's models, as the account route lists them. */
export const DEEPSEEK_MODELS = [
  { id: 'deepseek-flash', label: 'DeepSeek Flash' },
  { id: 'deepseek-v4-pro', label: 'DeepSeek V4 Pro' }
] as const

export const isDeepseekModel = (id: string): boolean => DEEPSEEK_MODELS.some((m) => m.id === id)

/** DeepSeek's models as picker entries, usable once the harness is set up. */
export function deepseekOptions(agent: AgentStatus | undefined): ModelOption[] {
  const note = unavailableNote(agent, 'DeepSeek')
  return DEEPSEEK_MODELS.map((m) => ({
    id: m.id,
    label: m.label,
    family: 'deepseek',
    agent: 'deepseek',
    available: note === null,
    note
  }))
}

export interface AntigravityModel {
  modelId: string
  name: string
}

/** Antigravity's models, as `agy models` lists them (the account decides which exist). */
export const antigravityIds = new Set<string>()

export const isAntigravityModel = (id: string): boolean =>
  antigravityIds.has(id) || /^gemini-(3|4)-/.test(id)

export function antigravityOptions(
  agent: AgentStatus | undefined,
  models: AntigravityModel[]
): ModelOption[] {
  const note = unavailableNote(agent, 'Antigravity')
  if (!models.length)
    return [
      {
        id: 'antigravity',
        label: 'Antigravity models',
        family: 'antigravity',
        agent: 'antigravity',
        available: false,
        note: note ?? 'Sign in with Google in Settings › AI to use these models'
      }
    ]
  return models.map((m) => ({
    id: m.modelId,
    label: m.name,
    family: 'antigravity',
    agent: 'antigravity',
    available: note === null,
    note
  }))
}

/** Codex's models as picker entries, its default first. */
export function gptOptions(models: CodexModel[]): ModelOption[] {
  const shown = models.filter((m) => !m.hidden)
  return [...shown.filter((m) => m.isDefault), ...shown.filter((m) => !m.isDefault)].map((m) => ({
    id: m.id,
    label: m.displayName,
    family: 'gpt',
    agent: 'codex',
    available: true,
    note: null
  }))
}
