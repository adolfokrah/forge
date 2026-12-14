import { describe, expect, it } from 'vitest'
import { isLoginTarget, loginTarget } from './agent-login'

describe('agent sign-in targets', () => {
  it('maps every AI to the progress target its sign-in reports', () => {
    expect(loginTarget('claude')).toBe('claude-login')
    expect(loginTarget('codex')).toBe('codex-login')
    expect(loginTarget('deepseek')).toBe('deepseek-login')
    expect(loginTarget('antigravity')).toBe('antigravity-login')
  })

  it('tells sign-ins apart from installs', () => {
    expect(isLoginTarget('claude-login')).toBe(true)
    expect(isLoginTarget('antigravity-login')).toBe(true)
    expect(isLoginTarget('claude')).toBe(false)
    expect(isLoginTarget('deepseek')).toBe(false)
  })
})
