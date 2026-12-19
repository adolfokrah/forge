import type { AgentStatus, ModelOption } from '@shared/models'
import { unavailableNote } from '../model-options'

/** Shown before Forge has asked Grok which models the account has. */
const FALLBACK = ['grok-4.7']

export const DEFAULT_MODEL = FALLBACK[0]

/** Model ids Grok runs: its own, and newer ones in the same naming. */
export const isGrokModel = (id: string): boolean => /^grok-[\w.-]+$/.test(id)

/** The models `grok models` lists for the signed-in account, its default first. */
export function parseGrokModels(text: string): string[] {
  const ids = [...text.matchAll(/^\s*\*?\s*(grok-[\w.-]+)/gm)].map((m) => m[1])
  const def = text.match(/Default model:\s*(grok-[\w.-]+)/)?.[1]
  const all = [...new Set(def ? [def, ...ids] : ids)]
  return all
}

/** "grok-4.7" as "Grok 4.7"; "grok-code-fast-1" as "Grok Code Fast 1". */
export const grokLabel = (id: string): string =>
  id
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

/** Grok's models as picker entries: the account's own list when Forge has it. */
export function grokOptions(agent: AgentStatus | undefined, ids: string[] = []): ModelOption[] {
  const note = unavailableNote(agent, 'Grok')
  return (ids.length ? ids : FALLBACK).map((id) => ({
    id,
    label: grokLabel(id),
    family: 'grok',
    agent: 'grok',
    available: note === null,
    note
  }))
}
