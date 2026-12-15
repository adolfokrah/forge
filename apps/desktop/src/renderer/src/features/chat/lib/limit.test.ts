import { describe, expect, it } from 'vitest'
import type { ModelOption } from '@shared/models'
import { switchTarget } from './limit'

const m = (id: string, agent: ModelOption['agent'], available = true): ModelOption => ({
  id,
  label: id,
  family: agent === 'codex' ? 'gpt' : agent === 'claude' ? 'claude' : 'deepseek',
  agent,
  available,
  note: null
})

describe('switchTarget', () => {
  it('picks a ready model on another plan that is not used up', () => {
    const at = '2026-01-01T00:00:00Z'
    const blocked = {
      agent: 'deepseek' as const,
      windows: [],
      blocked: true,
      blockedUntil: null,
      checkedAt: at
    }
    const opts = [
      m('opus', 'claude'),
      m('ds', 'deepseek'),
      m('gpt-off', 'codex', false),
      m('gpt', 'codex')
    ]
    expect(switchTarget(opts, { deepseek: blocked }, opts[0])?.id).toBe('gpt')
    expect(switchTarget([opts[0]], {}, opts[0])).toBeNull()
  })
})
