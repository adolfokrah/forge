import { describe, expect, it } from 'vitest'
import type { ModelOption } from '@shared/models'
import { withoutDuplicates } from './model-duplicates'

const model = (id: string, agent: string, extra: Partial<ModelOption> = {}): ModelOption => ({
  id,
  label: id,
  family: agent,
  agent,
  available: true,
  note: null,
  ...extra
})
const SERVES = [
  { agent: 'claude', makers: ['anthropic'] },
  { agent: 'codex', makers: ['openai'] }
]

describe('one model, one row', () => {
  it('hides OpenCode’s copies of models Claude Code and Codex run themselves', () => {
    const list = [
      model('opus', 'claude'),
      model('gpt-5.4', 'codex'),
      model('anthropic/claude-opus-4-7', 'opencode', { maker: 'anthropic' }),
      model('openai/gpt-5.4', 'opencode', { maker: 'openai' }),
      model('openrouter/moonshotai/kimi-k2', 'opencode', { maker: 'openrouter' })
    ]
    expect(withoutDuplicates(list, SERVES).map((m) => m.id)).toEqual([
      'opus',
      'gpt-5.4',
      'openrouter/moonshotai/kimi-k2'
    ])
  })

  it('keeps them while the AI that runs them has nothing to offer (not signed in)', () => {
    const list = [
      model('claude', 'claude', { available: false }),
      model('anthropic/claude-opus-4-7', 'opencode', { maker: 'anthropic' })
    ]
    expect(withoutDuplicates(list, SERVES)).toHaveLength(2)
  })
})
