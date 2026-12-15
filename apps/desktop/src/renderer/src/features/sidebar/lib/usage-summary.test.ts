import { describe, expect, it } from 'vitest'
import type { AgentUsage } from '@shared/models'
import { usageSummary } from './usage-summary'

const usage = (percents: number[]): AgentUsage => ({
  agent: 'claude',
  windows: percents.map((usedPercent) => ({ label: '', usedPercent, resetsAt: null })),
  blocked: false,
  blockedUntil: null,
  checkedAt: ''
})

describe('usageSummary', () => {
  it('lists each AI with its fullest window', () => {
    const rows = [
      { id: 'claude' as const, name: 'Claude' },
      { id: 'codex' as const, name: 'ChatGPT' }
    ]
    expect(usageSummary(rows, { claude: usage([12, 33]), codex: usage([77.6]) })).toBe(
      'Claude 33% · ChatGPT 78%'
    )
  })

  it('leaves out AIs without numbers, and shortens long names', () => {
    const rows = [
      { id: 'antigravity' as const, name: 'Gemini (Antigravity)' },
      { id: 'deepseek' as const, name: 'DeepSeek' }
    ]
    expect(usageSummary(rows, { antigravity: usage([5]) })).toBe('Gemini 5%')
    expect(usageSummary(rows, {})).toBe('')
  })
})
