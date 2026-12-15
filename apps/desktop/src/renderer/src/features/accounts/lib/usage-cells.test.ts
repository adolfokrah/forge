import { describe, expect, it } from 'vitest'
import type { AgentUsage } from '@shared/models'
import { usageCells, usageLevel } from './usage-cells'

const base: AgentUsage = {
  agent: 'claude',
  windows: [],
  blocked: false,
  blockedUntil: null,
  checkedAt: ''
}

describe('usageCells', () => {
  it('is empty before anything is known', () => {
    expect(usageCells(undefined)).toEqual([])
  })
  it('shows each plan window with how full it is', () => {
    const cells = usageCells({
      ...base,
      windows: [
        { label: '5-hour limit', usedPercent: 33, resetsAt: '2026-12-15T16:00:00Z' },
        { label: 'Weekly limit', usedPercent: 94, resetsAt: null }
      ]
    })
    expect(cells.map((c) => [c.label, c.value, c.level])).toEqual([
      ['5-hour limit', '33% used', 'low'],
      ['Weekly limit', '94% used', 'hi']
    ])
  })
  it('shows a balance and spend without bars', () => {
    const cells = usageCells({
      ...base,
      balance: { amount: '8.4', currency: 'usd' },
      spent: { amount: '1.6', currency: 'usd' }
    })
    expect(cells.map((c) => c.label)).toEqual(['Balance', 'Spent'])
    expect(cells.every((c) => c.percent === null)).toBe(true)
    expect(cells[0].value).toContain('8.40')
  })
})

describe('usageLevel', () => {
  it('marks nearly full and almost used up', () => {
    expect([usageLevel(74), usageLevel(78), usageLevel(90)]).toEqual(['low', 'mid', 'hi'])
  })
})
