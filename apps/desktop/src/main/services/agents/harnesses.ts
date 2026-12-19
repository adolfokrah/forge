import type { Harness } from '@forge/harness'
import type { AgentId, ModelOption } from '@shared/models'
import { claudeHarness } from './claude/harness'
import { codexHarness } from './codex/harness'
import { antigravityHarness } from './antigravity/harness'
import { deepseekHarness } from './deepseek/harness'
import { opencodeHarness } from './opencode/harness'
import { grokHarness } from './grok/harness'
import { museHarness } from './muse/harness'

// Every AI helper Forge can run. Adding one: write its harness (see packages/harness)
// and list it here.

// The order is the model picker's and the setup screen's: OpenCode's free models first.
// The default AI is the first ready one that isn't a fallback (meta.fallback).
export const HARNESSES: Harness<AgentId, ModelOption>[] = [
  opencodeHarness,
  claudeHarness,
  codexHarness,
  deepseekHarness,
  antigravityHarness,
  grokHarness,
  museHarness
]

/** The harness for an AI, by its id. */
export function harnessFor(id: AgentId): Harness<AgentId, ModelOption> {
  const harness = HARNESSES.find((h) => h.id === id)
  if (!harness) throw new Error(`No harness for ${id}.`)
  return harness
}

/**
 * The harness that runs a model id: the one that owns it, or else the one that takes any
 * model name (Claude Code), so a name saved before a list changed still works.
 */
export function harnessForModel(id: string): Harness<AgentId, ModelOption> {
  return (
    HARNESSES.find((h) => h.ownsModel?.(id)) ??
    HARNESSES.find((h) => h.can.anyModelName) ??
    HARNESSES[0]
  )
}

/** Whether an id names one of Forge's harnesses. */
export function isHarnessId(id: unknown): id is AgentId {
  return HARNESSES.some((h) => h.id === id)
}
