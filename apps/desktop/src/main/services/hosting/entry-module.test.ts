import { describe, expect, it } from 'vitest'
import { entryModule, hasDefaultExport } from './entry-module'
import type { WorkerModule } from './types'

const esm = (name: string, content: string): WorkerModule => ({ name, type: 'esm', content })
const handler = 'export default { fetch() { return new Response("hi") } }'
const chunk = 'export { AboutPage as component }'

describe('the server entry', () => {
  it('is the file the wrangler config leads to when it exports a handler', () => {
    const modules = [esm('index.js', handler), esm('server.js', handler)]
    expect(entryModule(modules, 'server.js')).toBe('server.js')
  })
  it('is index.js when wrangler named the bundle differently (TanStack Start: main is src/server.ts)', () => {
    const modules = [esm('assets/about-CzKGJ2wb.js', chunk), esm('index.js', handler)]
    expect(entryModule(modules, 'server.js')).toBe('index.js')
  })
  it('is never a chunk inside a folder, whatever order the files come in', () => {
    const modules = [
      esm('assets/Match-1.js', handler),
      esm('assets/about-2.js', chunk),
      esm('worker.js', handler)
    ]
    expect(entryModule(modules, 'nope.js')).toBe('worker.js')
  })
  it('is the only top-level file with a handler, whatever its name', () => {
    const modules = [esm('assets/a.js', chunk), esm('site-entry.js', 'export { app as default }')]
    expect(entryModule(modules, 'index.js')).toBe('site-entry.js')
  })
  it('is unknown when no file exports a handler', () => {
    expect(entryModule([esm('index.js', chunk), esm('assets/a.js', chunk)], 'index.js')).toBeNull()
    expect(entryModule([], 'index.js')).toBeNull()
  })
  it('spots default exports in bundled and minified code', () => {
    expect(hasDefaultExport('export default app')).toBe(true)
    expect(hasDefaultExport('export{createServerEntry,worker_entry_default as default};')).toBe(
      true
    )
    expect(hasDefaultExport('export { a as b }')).toBe(false)
  })
})
