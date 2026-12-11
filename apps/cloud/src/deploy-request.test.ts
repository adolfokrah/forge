import { describe, expect, it } from 'vitest'
import { checkReservedNames, FinishBody } from './deploy-request'

const noBindings = { assets: null, images: null, self: [], vars: {} }

describe('checkReservedNames', () => {
  it('refuses Forge’s own module and binding names', () => {
    expect(() =>
      checkReservedNames({ modules: [{ name: './forge-entry.js' }] }, noBindings, {})
    ).toThrow(/Forge uses that name/)
    expect(() => checkReservedNames(null, noBindings, { FORGE_VISIT_SALT: 'x' })).toThrow(
      /Forge uses it/
    )
  })

  it('refuses a name used twice', () => {
    expect(() =>
      checkReservedNames(null, { ...noBindings, vars: { KEY: 'a' } }, { KEY: 'b' })
    ).toThrow(/two different things/)
  })
})

describe('FinishBody', () => {
  it('refuses allow_importable_env', () => {
    const r = FinishBody.safeParse({
      jwt: 'x'.repeat(10),
      worker: {
        mainModule: 'index.js',
        modules: [{ name: 'index.js', type: 'esm', content: '' }],
        compatibilityDate: '2026-01-01',
        compatibilityFlags: ['allow_importable_env']
      }
    })
    expect(r.success).toBe(false)
  })
})
