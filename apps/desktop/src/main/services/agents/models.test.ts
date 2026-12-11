import { describe, expect, it } from 'vitest'
import { claudeLabel, claudeOptions, gptOptions, isGptModel } from './model-options'

const agent = { id: 'claude', installed: true, loggedIn: true } as Parameters<
  typeof claudeOptions
>[0]

describe('the model picker lists what each AI reports', () => {
  it('uses Claude Code’s own models, its default first', () => {
    const opts = claudeOptions(agent, [
      { value: 'opus', displayName: 'Opus 5.5', description: 'For complex work' },
      { value: 'default', displayName: 'Default (recommended)', description: 'Fable 5.1' },
      { value: 'haiku', displayName: 'Haiku 4.5' }
    ])
    expect(opts.map((m) => [m.id, m.label])).toEqual([
      ['default', 'Claude · Default (Fable 5.1)'],
      ['opus', 'Claude Opus 5.5'],
      ['haiku', 'Claude Haiku 4.5']
    ])
  })

  it('falls back to Claude’s aliases when Claude Code can’t be asked', () => {
    expect(claudeOptions(agent, []).map((m) => m.id)).toEqual([
      'default',
      'opus',
      'sonnet',
      'haiku'
    ])
    expect(claudeLabel({ value: 'default', displayName: 'Default (recommended)' })).toBe(
      'Claude · Default'
    )
    expect(
      claudeLabel({
        value: 'default',
        displayName: 'Default (recommended)',
        description: 'Opus 5.5 · Best for everyday, complex tasks'
      })
    ).toBe('Claude · Default (Opus 5.5)')
  })

  it('puts Codex’s default first', () => {
    const opts = gptOptions([
      { id: 'gpt-5.6-luna', displayName: 'GPT-5.6-Luna', hidden: false },
      { id: 'gpt-6-luna', displayName: 'GPT-6-Luna', hidden: false, isDefault: true }
    ])
    expect(opts.map((m) => m.id)).toEqual(['gpt-6-luna', 'gpt-5.6-luna'])
  })

  it('tells GPT models from Claude’s', () => {
    expect(isGptModel('gpt-6-luna')).toBe(true)
    expect(isGptModel('o5-mini')).toBe(true)
    expect(isGptModel('default')).toBe(false)
    expect(isGptModel('claude-fable-5-1')).toBe(false)
    expect(isGptModel('opus')).toBe(false)
  })
})
