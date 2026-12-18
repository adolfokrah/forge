import type { AgentStatus, ModelOption } from '@shared/models'
import { run } from '../../../lib/process'
import { providerNames } from './providers'
import { isImageModel } from '../../images/image-request'

// OpenCode's models, as `opencode models` lists them for this person: its own free
// models (no account needed) and those of any provider they connected. The list
// changes (free models come and go), so it's read again every few minutes.

const CACHE_MS = 10 * 60_000
let cache: { at: number; ids: string[] } | null = null
/** Every OpenCode model id seen, so an id from its list is routed back to it. */
export const opencodeIds = new Set<string>()

/** Forgets the list, so a newly connected provider's models show. */
export function clearOpencodeModels(): void {
  cache = null
}

/** OpenCode's own default model, listed first. */
export const DEFAULT_MODEL = 'opencode/big-pickle'
const DEFAULT = DEFAULT_MODEL

/** OpenCode's free models: "-free" ids, and its default (Big Pickle, free for now). */
export function isFreeModel(id: string): boolean {
  return id.endsWith('-free') || id === DEFAULT
}

/** A model's name for the picker: "Big Pickle", or "OpenRouter · Kimi K2" (its provider first). */
export function opencodeLabel(id: string): string {
  const [provider, ...rest] = id.split('/')
  // The model's own name: the last part of its id ("moonshotai/kimi-k2" is "Kimi K2").
  const name = (rest.at(-1) ?? id)
    .replace(/-free$/, '')
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ')
  return provider === 'opencode' ? name : `${providerNames([provider])} · ${name}`
}

/** The model ids in `opencode models` output, OpenCode's default first. */
export function parseModels(stdout: string): string[] {
  const ids = stdout
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^[\w.-]+\/\S+$/.test(l))
  return [...ids.filter((id) => id === DEFAULT), ...ids.filter((id) => id !== DEFAULT)]
}

/** OpenCode's models for the picker. */
export async function opencodeModels(
  status: AgentStatus,
  env: NodeJS.ProcessEnv
): Promise<ModelOption[]> {
  const placeholder = (note: string): ModelOption[] => [
    {
      id: DEFAULT,
      label: 'OpenCode models',
      family: 'opencode',
      agent: 'opencode',
      available: false,
      note
    }
  ]
  if (!status.installed) return placeholder('Set up OpenCode in Settings › AI to use it.')
  if (!cache || Date.now() - cache.at > CACHE_MS) {
    const res = await run(status.path, ['models'], { env, timeoutMs: 60_000 }).catch(() => null)
    const ids = res && res.code === 0 ? parseModels(res.stdout) : []
    if (!ids.length) return placeholder('Couldn’t load OpenCode’s models. Try again.')
    cache = { at: Date.now(), ids }
  }
  for (const id of cache.ids) opencodeIds.add(id)
  return cache.ids.map((id) => ({
    id,
    label: opencodeLabel(id),
    family: 'opencode',
    agent: 'opencode',
    available: true,
    note: null,
    free: isFreeModel(id),
    images: isImageModel(id),
    maker: id.split('/')[0]
  }))
}
