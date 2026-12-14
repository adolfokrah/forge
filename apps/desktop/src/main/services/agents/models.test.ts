import type { AgentStatus } from '@shared/models'
import { describe, expect, it } from 'vitest'
import {
  antigravityOptions,
  claudeLabel,
  claudeOptions,
  deepseekOptions,
  gptOptions,
  isGptModel
} from './model-options'

const agent = { id: 'claude', installed: true, loggedIn: true } as Parameters<
  typeof claudeOptions
>[0]

describe('the model picker lists what each AI reports', () => {
  it('lists Antigravity’s account models, with its own mark', () => {
    const antigravity = {
      id: 'antigravity',
      installed: true,
      path: '/bin/agy',
      version: '1.5.30',
      loggedIn: true,
      account: 'a@b.c',
      plan: null
    } as Parameters<typeof antigravityOptions>[0]
    expect(
      antigravityOptions(antigravity, [
        { modelId: 'gemini-4-hydrogen-high', name: 'Gemini 4 Hydrogen (High)' },
        { modelId: 'gemini-4-hydrogen-low', name: 'Gemini 4 Hydrogen (Low)' }
      ]).map((m) => [m.id, m.family, m.available])
    ).toEqual([
      ['gemini-4-hydrogen-high', 'antigravity', true],
      ['gemini-4-hydrogen-low', 'antigravity', true]
    ])
  })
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

describe('DeepSeek models in the picker', () => {
  const status = (loggedIn: boolean | null): AgentStatus => ({
    id: 'deepseek',
    installed: true,
    path: '/tmp/dsh',
    version: '0.3.0-rc.1',
    loggedIn,
    account: null,
    plan: null
  })

  it('lists both models, unusable until the account signs in', () => {
    const options = deepseekOptions(status(false))
    expect(options.map((o) => o.id)).toEqual(['deepseek-flash', 'deepseek-v4-pro'])
    expect(options[0]).toMatchObject({ family: 'deepseek', agent: 'deepseek', available: false })
    expect(options[0].note).toContain('DeepSeek')
  })

  it('makes them usable once signed in', () => {
    expect(deepseekOptions(status(true)).every((o) => o.available)).toBe(true)
  })

  it('lists nothing usable before the harness is installed', () => {
    const options = deepseekOptions({ id: 'deepseek', installed: false })
    expect(options).toHaveLength(2)
    expect(options.every((o) => !o.available)).toBe(true)
  })
})
