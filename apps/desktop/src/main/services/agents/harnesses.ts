import type { Harness } from '@forge/harness'
import type { AgentId, ModelOption } from '@shared/models'
import { claudeHarness } from './claude/harness'
import { codexHarness } from './codex/harness'
import { antigravityHarness } from './antigravity/harness'
import { deepseekHarness } from './deepseek/harness'

// Every AI helper Forge can run. Adding one: write its harness (see packages/harness)
// and list it here.

// The order is the model picker's and the setup screen's.
export const HARNESSES: Harness<AgentId, ModelOption>[] = [
  claudeHarness,
  codexHarness,
  deepseekHarness,
  antigravityHarness
]

/** The harness for an AI, by its id. */
export function harnessFor(id: AgentId): Harness<AgentId, ModelOption> {
  const harness = HARNESSES.find((h) => h.id === id)
  if (!harness) throw new Error(`No harness for ${id}.`)
  return harness
}
