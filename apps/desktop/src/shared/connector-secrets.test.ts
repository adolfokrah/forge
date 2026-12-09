import { describe, expect, it } from 'vitest'
import { keyMode, secretProblem } from './connector-secrets'

const secretKey = {
  label: 'Paystack secret key',
  pattern: '^sk_(test|live)_[0-9A-Za-z]{16,}$',
  patternHint: 'Starts with sk_test_ or sk_live_.'
}

describe('connector keys', () => {
  it('accepts a key that looks right and says why one does not', () => {
    expect(secretProblem(secretKey, 'sk_' + 'test_0123456789abcdef0123')).toBeNull()
    expect(secretProblem(secretKey, 'pk_test_0123456789abcdef0123')).toBe(
      'Starts with sk_test_ or sk_live_.'
    )
    expect(secretProblem(secretKey, 'sk_test_0123 456789abcdef')).toMatch(/spaces/)
    expect(secretProblem(secretKey, '')).toBeNull()
    expect(secretProblem({ label: 'Any key' }, 'whatever-value')).toBeNull()
  })

  it('tells test keys from live ones', () => {
    expect(keyMode('sk_test_abc')).toBe('test')
    expect(keyMode(' pk_live_abc ')).toBe('live')
    expect(keyMode('rk_live_abc')).toBe('live')
    expect(keyMode('whsec_abc')).toBeNull()
  })
})
