import { describe, expect, it } from 'vitest'
import { checkLive, liveProblem } from './live-check'

const page1101 =
  '<title>Worker threw exception | example.workers.dev | Cloudflare</title><h1>Error 1101</h1>'

describe('a published site that answers with an error', () => {
  it('is reported with what Cloudflare said', () => {
    expect(liveProblem(500, page1101)).toContain('HTTP 500: its server code threw an error')
    expect(liveProblem(503, '<h1>Error 1102</h1>')).toContain('Cloudflare error 1102')
    expect(liveProblem(502, '')).toContain('a server error')
  })
  it('is not a 404, a redirect or a fine page', () => {
    expect(liveProblem(404, 'not here')).toBeNull()
    expect(liveProblem(301, '')).toBeNull()
    expect(liveProblem(200, '<h1>Welcome</h1>')).toBeNull()
  })
  it('is checked more than once, and fine as soon as it answers', async () => {
    const answers = [500, 500, 200]
    let calls = 0
    const fetchImpl = (async () => {
      calls++
      return new Response(page1101, { status: answers.shift() ?? 200 })
    }) as unknown as typeof fetch
    expect(await checkLive('https://a.test', fetchImpl, 3, 0)).toBeNull()
    expect(calls).toBe(3)
  })
  it('stays a problem when every try fails', async () => {
    const fetchImpl = (async () =>
      new Response(page1101, { status: 500 })) as unknown as typeof fetch
    expect(await checkLive('https://a.test', fetchImpl, 2, 0)).toContain('HTTP 500')
  })
  it('is no problem when the site cannot be reached yet', async () => {
    const fetchImpl = (async () => {
      throw new Error('ENOTFOUND')
    }) as unknown as typeof fetch
    expect(await checkLive('https://a.test', fetchImpl, 2, 0)).toBeNull()
  })
})
