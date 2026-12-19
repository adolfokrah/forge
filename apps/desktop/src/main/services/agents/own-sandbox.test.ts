import { describe, expect, it } from 'vitest'
import { envDir } from './own-sandbox'

describe('envDir', () => {
  it('uses the folder set in the environment', () => {
    expect(envDir({ GROK_HOME: '/Users/a/ai/grok' }, 'GROK_HOME', '~/.grok')).toBe(
      '/Users/a/ai/grok'
    )
  })
  it('falls back when unset, empty or relative', () => {
    expect(envDir({}, 'GROK_HOME', '~/.grok')).toBe('~/.grok')
    expect(envDir({ GROK_HOME: '' }, 'GROK_HOME', '~/.grok')).toBe('~/.grok')
    expect(envDir({ GROK_HOME: 'grok' }, 'GROK_HOME', '~/.grok')).toBe('~/.grok')
  })
})
