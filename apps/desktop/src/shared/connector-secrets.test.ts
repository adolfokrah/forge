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

  it('keeps secret keys out of VITE_ keys, which every visitor can read', () => {
    const pub = { name: 'VITE_CASHIAR_KEY', label: 'Cashiar store key' }
    for (const v of [
      'sk_' + 'live_0123456789abcdef',
      'rk_' + 'live_0123456789',
      'whsec_' + '0123456789',
      're_' + 'AbCdEf12_0123456789abcdef',
      'sntrys_' + '0123456789abcdef',
      'ntn_' + '0123456789abcdef',
      'secret_' + '0123456789abcdef',
      'phx_' + '0123456789abcdef'
    ])
      expect(secretProblem(pub, v)).toMatch(/secret key/)
    expect(secretProblem(pub, 'pk_live_0123456789')).toBeNull()
    expect(
      secretProblem({ name: 'VITE_POSTHOG_KEY', label: 'k' }, 'phc_' + '0123456789abcdef')
    ).toBeNull()
    expect(
      secretProblem({ name: 'STRIPE_SECRET_KEY', label: 'k' }, 'sk_' + 'live_0123456789')
    ).toBeNull()
  })
})

describe('Datadog keys', () => {
  it('takes the public client token in the browser, never the API or application key', () => {
    const client = {
      name: 'VITE_DD_CLIENT_TOKEN',
      label: 'Datadog client token',
      pattern: '^pub[0-9a-f]{32}$',
      patternHint: 'A client token starts with pub.'
    }
    expect(secretProblem(client, 'pub' + '0123456789abcdef'.repeat(2))).toBeNull()
    expect(secretProblem(client, '0123456789abcdef'.repeat(2))).toBe(
      'A client token starts with pub.'
    )
    for (const name of ['VITE_DD_API_KEY', 'VITE_DD_APP_KEY', 'VITE_DD_APPLICATION_KEY'])
      expect(secretProblem({ name, label: 'Datadog key' }, '0123456789abcdef'.repeat(2))).toMatch(
        /server code/
      )
  })
})
