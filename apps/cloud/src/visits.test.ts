import { describe, expect, it } from 'vitest'
import { mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { pathToFileURL } from 'url'
import {
  staticModule,
  visitsQueries,
  visitTag,
  visitTagFrom,
  VISIT_TAGS_REQUIRED,
  wrapperModule
} from './visits'

/** What a browser sends when a person opens a page. */
const BROWSER = {
  accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
  'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'sec-fetch-mode': 'navigate',
  'sec-fetch-dest': 'document'
}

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
    expect(wrapped).toContain(
      'const { FORGE_VISITS, FORGE_VISIT_SALT, FORGE_PRIMARY_HOST, ...siteEnv } = env'
    )
    expect(staticModule('bakery', tag)).toContain(`const TAG = "${tag}"`)
  })
})

describe('visitsQueries', () => {
  it('counts only tagged rows (and older untagged ones) for tagged sites', () => {
    const tag = 'b'.repeat(32)
    const q = visitsQueries('bakery', 7, { tag, since: '2026-12-09T10:00:00.000Z' })
    for (const sql of Object.values(q)) {
      expect(sql).toContain(
        `index1 = 'bakery' AND (blob7 = '${tag}' OR (blob7 = '' AND timestamp < toDateTime('2026-12-09 10:00:00')))`
      )
    }
  })
  it('counts untagged rows for sites not published since tags only until the cutoff', () => {
    const tag = 'b'.repeat(32)
    expect(visitTagFrom({})).toBe(VISIT_TAGS_REQUIRED)
    expect(visitTagFrom({ visitTagSince: '2026-12-09T10:00:00.000Z' })).toBe(
      '2026-12-09T10:00:00.000Z'
    )
    const daily = visitsQueries('bakery', 7, { tag, since: visitTagFrom({}) }).daily
    expect(daily).toContain(
      `blob7 = '${tag}' OR (blob7 = '' AND timestamp < toDateTime('2027-01-15 00:00:00'))`
    )
  })
  it('counts no row from before the site record was created (a name someone else had)', () => {
    const tag = 'b'.repeat(32)
    const q = visitsQueries('bakery', 30, {
      tag,
      since: '2026-12-09T10:00:00.000Z',
      from: '2026-12-05T08:30:00.000Z'
    })
    for (const sql of Object.values(q))
      expect(sql).toContain(`AND timestamp >= toDateTime('2026-12-05 08:30:00')`)
    expect(() =>
      visitsQueries('bakery', 7, { tag, since: '2026-12-09T10:00:00Z', from: "x') OR 1=1 --" })
    ).toThrow()
  })
  it('refuses a malformed tag', () => {
    expect(() =>
      visitsQueries('bakery', 7, { tag: "x' OR 1=1 --", since: '2026-12-09T10:00:00Z' })
    ).toThrow()
  })
})

describe('the counter wrapper at run time', () => {
  // Loads the generated entry module next to a site's own main module and runs it.
  async function load(main: string): Promise<{ default: unknown }> {
    const dir = await mkdtemp(join(tmpdir(), 'forge-visits-'))
    await writeFile(join(dir, 'main.mjs'), main)
    await writeFile(
      join(dir, 'entry.mjs'),
      wrapperModule('main.mjs', 'bakery', 'c'.repeat(32), [
        'forge-live.workers.dev',
        'forge-app.site'
      ])
    )
    return import(pathToFileURL(join(dir, 'entry.mjs')).href)
  }
  const env = () => {
    const rows: unknown[] = []
    return {
      rows,
      env: {
        FORGE_VISITS: { writeDataPoint: (r: unknown) => rows.push(r) },
        FORGE_VISIT_SALT: 's',
        ASSETS: {}
      }
    }
  }
  const page = () =>
    new Request('https://bakery.example/', {
      headers: BROWSER
    })

  it('forwards the free address to the site’s own live domain', async () => {
    const mod = await load(`export default { fetch() { return new Response('site') } }`)
    const { env: e } = env()
    const app = mod.default as { fetch: Function }
    const withHome = { ...e, FORGE_PRIMARY_HOST: 'www.bakery.com' }
    const ctx = { waitUntil() {} }
    const moved = await app.fetch(
      new Request('https://bakery.forge-live.workers.dev/menu?x=1'),
      withHome,
      ctx
    )
    expect(moved.status).toBe(301)
    expect(moved.headers.get('location')).toBe('https://www.bakery.com/menu?x=1')
    const home = await app.fetch(new Request('https://www.bakery.com/menu'), withHome, ctx)
    expect(await home.text()).toBe('site')
    const ours = await app.fetch(new Request('https://bakery.forge-app.site/'), withHome, ctx)
    expect(ours.headers.get('location')).toBe('https://www.bakery.com/')
    const freeHome = { ...e, FORGE_PRIMARY_HOST: 'bakery.forge-app.site' }
    const toOurs = await app.fetch(
      new Request('https://bakery.forge-live.workers.dev/a'),
      freeHome,
      ctx
    )
    expect(toOurs.headers.get('location')).toBe('https://bakery.forge-app.site/a')
    const atHome = await app.fetch(new Request('https://bakery.forge-app.site/a'), freeHome, ctx)
    expect(await atHome.text()).toBe('site')
    const free = await app.fetch(new Request('https://bakery.forge-live.workers.dev/'), e, ctx)
    expect(await free.text()).toBe('site')
  })

  it('leaves out robot files and visits from cloud data centres', async () => {
    const mod = await load(`export default { fetch() { return new Response('site') } }`)
    const { rows, env: e } = env()
    const app = mod.default as { fetch: Function }
    const waits: Promise<unknown>[] = []
    const ctx = { waitUntil: (p: Promise<unknown>) => waits.push(p) }
    const as = (path: string, asn?: number) =>
      Object.assign(
        new Request(`https://bakery.example${path}`, {
          headers: BROWSER
        }),
        { cf: { asn, country: 'US' } }
      )
    for (const path of ['/robots.txt', '/sitemap.xml', '/llms.txt', '/.well-known/x'])
      await app.fetch(as(path), e, ctx)
    await app.fetch(as('/', 16509), e, ctx) // AWS
    await Promise.all(waits)
    expect(rows).toHaveLength(0)
    await app.fetch(as('/'), e, ctx)
    await app.fetch(as('/about.html', 3320), e, ctx) // a home internet provider
    await app.fetch(as('/install', 13335), e, ctx) // Cloudflare WARP: real people
    await app.fetch(as('/users/jane.doe'), e, ctx) // dots in a page's address
    await app.fetch(as('/docs/v1.2'), e, ctx)
    await Promise.all(waits)
    expect(rows).toHaveLength(5)
  })

  it('counts people opening a page, not scripts, prefetches, headless browsers or AI crawlers', async () => {
    const mod = await load(`export default { fetch() { return new Response('site') } }`)
    const { rows, env: e } = env()
    const app = mod.default as { fetch: Function }
    const waits: Promise<unknown>[] = []
    const ctx = { waitUntil: (p: Promise<unknown>) => waits.push(p) }
    const visit = (headers: Record<string, string>) =>
      app.fetch(new Request('https://bakery.example/', { headers }), e, ctx)
    const { 'sec-fetch-mode': _m, 'sec-fetch-dest': _d, ...noFetchMeta } = BROWSER
    await visit(noFetchMeta) // a script with a browser's user agent
    await visit({ ...BROWSER, 'sec-purpose': 'prefetch' })
    await visit({ ...BROWSER, purpose: 'prefetch' })
    await visit({ ...BROWSER, 'sec-fetch-dest': 'iframe' })
    await visit({ ...BROWSER, 'user-agent': 'python-requests/2.32' })
    await visit({ ...BROWSER, 'user-agent': 'Mozilla/5.0' })
    await visit({
      ...BROWSER,
      'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36'
    })
    await visit({
      ...BROWSER,
      'user-agent': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)'
    })
    await Promise.all(waits)
    expect(rows).toHaveLength(0)
    await visit(BROWSER)
    await visit({
      ...BROWSER,
      'user-agent':
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
    })
    await visit({
      ...BROWSER,
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0'
    })
    await visit({
      ...BROWSER,
      'user-agent':
        'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 DuckDuckGo/5'
    })
    await Promise.all(waits)
    expect(rows).toHaveLength(4)
  })

  it('hides the bindings from an object export, in fetch and in its other handlers', async () => {
    const mod = await load(`export default {
      fetch(req, env) { return new Response(Object.keys(env).sort().join(',')) },
      scheduled(ev, env) { globalThis.__seen = Object.keys(env).sort().join(',') }
    }`)
    const { rows, env: e } = env()
    const waits: Promise<unknown>[] = []
    const app = mod.default as { fetch: Function; scheduled: Function }
    const res = await app.fetch(page(), e, { waitUntil: (p: Promise<unknown>) => waits.push(p) })
    await Promise.all(waits)
    expect(await res.text()).toBe('ASSETS')
    expect(rows).toHaveLength(1)
    await app.scheduled({}, e, { waitUntil() {} })
    expect((globalThis as { __seen?: string }).__seen).toBe('ASSETS')
  })

  it('hides the bindings from a class export (WorkerEntrypoint style) and still counts the visit', async () => {
    const mod = await load(`class Base { constructor(ctx, env) { this.ctx = ctx; this.env = env } }
      export default class Site extends Base {
        fetch(req) { return new Response(Object.keys(this.env).sort().join(',')) }
      }`)
    const { rows, env: e } = env()
    const waits: Promise<unknown>[] = []
    const Site = mod.default as new (
      ctx: unknown,
      env: unknown
    ) => { fetch(r: Request): Promise<Response> }
    const site = new Site({ waitUntil: (p: Promise<unknown>) => waits.push(p) }, e)
    const res = await site.fetch(page())
    await Promise.all(waits)
    expect(await res.text()).toBe('ASSETS')
    expect(rows).toHaveLength(1)
  })
})
