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
  it('keeps the site’s compatibility flags as they are (process.env needs nodejs_compat alone)', () => {
    const parsed = FinishBody.safeParse({
      jwt: 'jwtjwtjwtjwt',
      worker: {
        mainModule: 'index.js',
        modules: [{ name: 'index.js', type: 'esm', content: 'export default {}' }],
        compatibilityDate: '2025-09-02',
        compatibilityFlags: ['nodejs_compat']
      }
    })
    expect(parsed.success && parsed.data.worker?.compatibilityFlags).toEqual(['nodejs_compat'])
  })
})
