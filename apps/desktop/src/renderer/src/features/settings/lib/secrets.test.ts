import { describe, expect, it } from 'vitest'
import { cleanName, maskValue, secretNameError, withSecret } from './secrets'

const VARS = [{ key: 'STRIPE_KEY', value: 'sk_test_123456789' }]

describe('secrets', () => {
  it('checks names', () => {
    expect(secretNameError('MY KEY', VARS)).toMatch(/letters, numbers and _/)
    expect(secretNameError('STRIPE_KEY', VARS)).toMatch(/already here/)
    expect(secretNameError('STRIPE_KEY', VARS, 'STRIPE_KEY')).toBeNull()
    expect(secretNameError('VITE_URL', VARS)).toBeNull()
    expect(cleanName('MY KEY')).toBe('MY_KEY')
  })

  it('hides values but keeps what kind they are', () => {
    expect(maskValue('postgres://user:pw@ep-1.neon.tech/db')).toBe('postgres://••••••••••••')
    expect(maskValue('sk_test_abcdefghijkl')).toBe('sk_test_••••••••••••')
    expect(maskValue('re_abc')).toBe('re_••••••••')
    expect(maskValue('plainvalue')).toBe('••••••••••')
    expect(maskValue('')).toBe('—')
  })

  it('changes, adds and removes one secret', () => {
    expect(withSecret(VARS, 'STRIPE_KEY', 'x')).toEqual([{ key: 'STRIPE_KEY', value: 'x' }])
    expect(withSecret(VARS, 'A', 'b')).toHaveLength(2)
    expect(withSecret(VARS, 'STRIPE_KEY', null)).toEqual([])
  })
})
