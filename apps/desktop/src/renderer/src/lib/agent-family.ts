import type { AgentId } from '@shared/models'

/** The brand mark (BrandIcon family) for each AI helper. */
export function familyOf(id: AgentId): 'claude' | 'gpt' | 'deepseek' | 'antigravity' {
  return id === 'codex' ? 'gpt' : id
}
