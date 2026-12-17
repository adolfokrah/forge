import { describe, expect, it } from 'vitest'
import { isFreeModel, opencodeLabel, parseModels } from './models'

describe('OpenCode’s models', () => {
  it('reads `opencode models`, its default first', () => {
    const out =
      'opencode/hy4-flash-free\nopencode/big-pickle\n\nWarning: something\nanthropic/claude-sonnet-4-5\n'
    expect(parseModels(out)).toEqual([
      'opencode/big-pickle',
      'opencode/hy4-flash-free',
      'anthropic/claude-sonnet-4-5'
    ])
  })

  it('names them for the picker', () => {
    expect(opencodeLabel('opencode/big-pickle')).toBe('Big Pickle')
    expect(opencodeLabel('opencode/hy4-flash-free')).toBe('Hy4 Flash')
    expect(isFreeModel('opencode/hy4-flash-free')).toBe(true)
    expect(isFreeModel('opencode/big-pickle')).toBe(true)
    expect(isFreeModel('openrouter/moonshotai/kimi-k2')).toBe(false)
    expect(opencodeLabel('anthropic/claude-sonnet-4-5')).toBe('Anthropic API · Claude Sonnet 4 5')
    expect(opencodeLabel('openrouter/moonshotai/kimi-k2')).toBe('OpenRouter · Kimi K2')
  })
})
