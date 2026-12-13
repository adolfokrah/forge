import { describe, expect, it } from 'vitest'
import { unsupportedFramework } from './framework'

describe('unsupportedFramework', () => {
  it('names Nuxt and keeps a Vite site', () => {
    expect(unsupportedFramework({ nuxt: '3' }, null)).toContain('Nuxt')
    expect(unsupportedFramework({ vite: '6', react: '19' }, null)).toBeNull()
  })
  it('allows Next.js only with OpenNext and a wrangler config', () => {
    expect(unsupportedFramework({ next: '15' }, null)).toContain('Next.js')
    expect(unsupportedFramework({ next: '15', '@opennextjs/cloudflare': '1' }, null)).toContain(
      'Next.js'
    )
    expect(
      unsupportedFramework({ next: '15', '@opennextjs/cloudflare': '1' }, { main: 'worker.js' })
    ).toBeNull()
  })
  it('needs a static or Cloudflare adapter for SvelteKit and Remix', () => {
    expect(unsupportedFramework({ '@sveltejs/kit': '2' }, null)).toContain('SvelteKit')
    expect(
      unsupportedFramework({ '@sveltejs/kit': '2', '@sveltejs/adapter-static': '3' }, null)
    ).toBeNull()
    expect(unsupportedFramework({ '@remix-run/react': '2' }, null)).toContain('Remix')
    expect(
      unsupportedFramework({ '@remix-run/react': '2', '@remix-run/cloudflare': '2' }, null)
    ).toBeNull()
  })
  it('names a server framework', () => {
    expect(unsupportedFramework({ '@nestjs/core': '11' }, null)).toContain('NestJS')
  })
})
