import { describe, expect, it } from 'vitest'
import { grokLabel, grokOptions, isGrokModel, parseGrokModels } from './models'

describe('Grok models', () => {
  it('lists its default first, usable once signed in', () => {
    const ready = grokOptions({
      id: 'grok',
      installed: true,
      path: '/bin/grok',
      version: '1.0.116',
      loggedIn: true,
      account: null,
      plan: null
    })
    expect(ready.map((m) => m.id)).toEqual(['grok-4.7'])
    expect(ready.every((m) => m.available && m.agent === 'grok' && m.family === 'grok')).toBe(true)
    const missing = grokOptions({ id: 'grok', installed: false })
    expect(missing[0]).toMatchObject({
      available: false,
      note: expect.stringContaining('Set up Grok')
    })
  })

  it('owns grok model ids only', () => {
    expect(isGrokModel('grok-4.6')).toBe(true)
    expect(isGrokModel('grok-5')).toBe(true)
    expect(isGrokModel('opencode/grok-code')).toBe(false)
    expect(isGrokModel('gpt-5')).toBe(false)
  })

  it('reads the account’s models from grok models', () => {
    const text =
      'You are logged in with grok.com.\n\nDefault model: grok-4.7\n\nAvailable models:\n  * grok-4.7 (default)\n    grok-code-fast-1\n'
    expect(parseGrokModels(text)).toEqual(['grok-4.7', 'grok-code-fast-1'])
    expect(parseGrokModels('You are not authenticated.')).toEqual([])
    expect(grokLabel('grok-code-fast-1')).toBe('Grok Code Fast 1')
  })
})
