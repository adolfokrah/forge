import type { Harness } from '@forge/harness'
import type { AgentId } from '@shared/models'
import { claudeHarness } from './claude/harness'
import { codexHarness } from './codex/harness'
import { antigravityHarness } from './antigravity/harness'
import { deepseekHarness } from './deepseek/harness'

// Every AI helper Forge can run. Adding one: write its harness (see packages/harness)
// and list it here.

export const HARNESSES: Harness<AgentId>[] = [
  claudeHarness,
  codexHarness,
  antigravityHarness,
  deepseekHarness
]

/** The harness for an AI, by its id. */
export function harnessFor(id: AgentId): Harness<AgentId> {
  const harness = HARNESSES.find((h) => h.id === id)
  if (!harness) throw new Error(`No harness for ${id}.`)
  return harness
}
