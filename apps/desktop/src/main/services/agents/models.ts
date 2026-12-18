import { homedir } from 'os'
import type { AgentStatus, ModelOption } from '@shared/models'
import {
  CLAUDE_FALLBACK,
  antigravityIds,
  gptIds,
  gptOptions,
  unavailableNote,
  type AntigravityModel,
  type CodexModel
} from './model-options'
import { run } from '../../lib/process'
import { getUserEnv } from './shell-env'
import { agentProgram } from './locations'
import { withAppServer } from './codex/app-server'
import { claudeInitialize, type ClaudeModelInfo } from './claude/initialize'
import { withoutDuplicates } from './model-duplicates'

export {
  claudeLabel,
  claudeOptions,
  deepseekOptions,
  gptOptions,
  isAntigravityModel,
  isDeepseekModel,
  isGptModel
} from './model-options'

// The model picker lists what each AI offers this person, as the AI itself reports it:
// Claude Code's models from its `initialize` reply, Codex's from `model/list`. Each one's
// own default comes first, so Forge never picks models for them. A fixed Claude list is
// only the fallback for when Claude Code can't be asked.

/** How long Claude's list is kept (asking starts Claude Code, which takes a moment). */
const CLAUDE_CACHE_MS = 10 * 60_000
let claudeCache: { at: number; models: ClaudeModelInfo[] } | null = null

/** Claude's models as Claude Code reports them for this account (kept 10 minutes). */
export async function claudeModels(agent: AgentStatus | undefined): Promise<ClaudeModelInfo[]> {
  if (!agent?.installed || agent.loggedIn === false) return CLAUDE_FALLBACK
  if (claudeCache && Date.now() - claudeCache.at < CLAUDE_CACHE_MS) return claudeCache.models
  const prog = await agentProgram('claude', await getUserEnv()).catch(() => null)
  if (!prog) return CLAUDE_FALLBACK
  const { models } = await claudeInitialize(prog.bin, prog.env, homedir())
  if (!models.length) return CLAUDE_FALLBACK
  claudeCache = { at: Date.now(), models }
  return models
}

/** ChatGPT's models as Codex reports them for this account, or a placeholder saying why not. */
export async function gptModels(agent: AgentStatus | undefined): Promise<ModelOption[]> {
  const note = unavailableNote(agent, 'ChatGPT')
  const placeholder: ModelOption[] = [
    { id: 'gpt', label: 'GPT models', family: 'gpt', agent: 'codex', available: false, note }
  ]
  if (note || !agent?.installed) return placeholder

  try {
    const prog = await agentProgram('codex', await getUserEnv())
    if (!prog) return placeholder
    const res = await withAppServer(prog.bin, prog.env, (s) =>
      s.request<{ data: CodexModel[] }>('model/list', {})
    )
    const options = gptOptions(res.data)
    for (const o of options) gptIds.add(o.id)
    return options.length ? options : placeholder
  } catch {
    return [{ ...placeholder[0], note: "Couldn't load GPT models. Try again." }]
  }
}

const ANTIGRAVITY_CACHE_MS = 10 * 60_000
let antigravityCache: { at: number; models: AntigravityModel[] } | null = null

/** Antigravity's models for this account, from `agy models` (kept 10 minutes). */
export async function antigravityModels(
  agent: AgentStatus | undefined,
  opts: { allowInstalled?: boolean } = {}
): Promise<AntigravityModel[]> {
  if (!agent?.installed || agent.loggedIn === false) return []
  if (antigravityCache && Date.now() - antigravityCache.at < ANTIGRAVITY_CACHE_MS)
    return antigravityCache.models
  const prog = await agentProgram('antigravity', await getUserEnv(), opts).catch(() => null)
  if (!prog) return []
  const res = await run(prog.bin, ['models'], { env: prog.env, timeoutMs: 60_000 }).catch(
    () => null
  )
  if (!res || res.code !== 0) return []
  const models = res.stdout
    .split('\n')
    .map((line) => line.split('\t'))
    .filter((parts) => parts.length >= 2)
    .map((parts) => ({ modelId: parts[0].trim(), name: parts.slice(1).join('\t').trim() }))
    .filter((m) => m.modelId && m.name)
  for (const m of models) antigravityIds.add(m.modelId)
  antigravityCache = { at: Date.now(), models }
  return models
}

/** Every AI's models for the picker, in the harnesses' order. */
export async function listModels(agents: AgentStatus[]): Promise<ModelOption[]> {
  const { HARNESSES } = await import('./harnesses')
  const lists = await Promise.all(
    HARNESSES.map((h) =>
      h.models(agents.find((a) => a.id === h.id) ?? { id: h.id, installed: false })
    )
  )
  const serves = HARNESSES.map((h) => ({ agent: h.id, makers: h.meta.serves ?? [] }))
  const fallbacks = new Set(HARNESSES.filter((h) => h.meta.fallback).map((h) => h.id))
  return withoutDuplicates(lists.flat(), serves).map((m) =>
    fallbacks.has(m.agent) ? { ...m, fallback: true } : m
  )
}
