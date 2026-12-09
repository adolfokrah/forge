import { describe, expect, it } from 'vitest'
import { staticModule, visitsQueries, visitTag, wrapperModule } from './visits'

describe('visit tags', () => {
  it('differ per site and per secret, so one site cannot write as another', async () => {
    const a = await visitTag('secret', 'bakery')
    expect(a).toMatch(/^[0-9a-f]{32}$/)
    expect(await visitTag('secret', 'bakery')).toBe(a)
    expect(await visitTag('secret', 'florist')).not.toBe(a)
    expect(await visitTag('other', 'bakery')).not.toBe(a)
  })
  it('are written by the counter, which keeps its bindings from the site code', () => {
    const tag = 'a'.repeat(32)
    const wrapped = wrapperModule('main.js', 'bakery', tag)
    expect(wrapped).toContain(`const TAG = "${tag}"`)
    expect(wrapped).toContain('const { FORGE_VISITS, FORGE_VISIT_SALT, ...siteEnv } = env')
    expect(wrapped).toContain('app.fetch(request, siteEnv, ctx)')
    expect(staticModule('bakery', tag)).toContain(`const TAG = "${tag}"`)
  })
})

describe('visitsQueries', () => {
  it('counts only tagged rows (and older untagged ones) for tagged sites', () => {
    const tag = 'b'.repeat(32)
    const q = visitsQueries('bakery', 7, { tag, since: '2026-12-09T10:00:00.000Z' })
    for (const sql of Object.values(q)) {
      expect(sql).toContain(`index1 = 'bakery' AND (blob7 = '${tag}' OR (blob7 = '' AND timestamp < toDateTime('2026-12-09 10:00:00')))`)
    }
  })
  it("keeps the name alone for sites not published since tags", () => {
    expect(visitsQueries('bakery', 7).daily).not.toContain('blob7')
  })
  it('refuses a malformed tag', () => {
    expect(() => visitsQueries('bakery', 7, { tag: "x' OR 1=1 --", since: '2026-12-09T10:00:00Z' })).toThrow()
  })
})
