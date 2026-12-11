import { describe, expect, it } from 'vitest'
import { claudeOptions } from './models'

describe('claudeOptions', () => {
  it('offers Opus (the default), Fable, Sonnet and Haiku', () => {
    const agent = { id: 'claude', installed: true, loggedIn: true } as Parameters<
      typeof claudeOptions
    >[0]
    expect(claudeOptions(agent).map((m) => [m.id, m.label])).toEqual([
      ['opus', 'Claude Opus 5.5'],
      ['claude-fable-5-1', 'Claude Fable 5.1'],
      ['sonnet', 'Claude Sonnet 5.5'],
      ['haiku', 'Claude Haiku 4.5']
    ])
  })
})
