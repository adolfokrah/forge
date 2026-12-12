// Which bundled file is the site's server entry: the one Forge's wrapper on Forge Cloud
// imports and runs. It must have a default export (the `{ fetch }` handler), or the
// published site answers every request with "Worker threw exception".

import type { WorkerModule } from './types'

/** True when the code has an ES default export (`export default` or `export { x as default }`). */
export const hasDefaultExport = (code: string): boolean =>
  /\bexport\s+default\b/.test(code) || /\bexport\s*\{[^}]*\bas\s+default\b/.test(code)

/** Entry file names bundlers use, most common first. */
const USUAL = ['index.js', 'index.mjs', 'worker.js', '_worker.js', 'server.js', 'main.js']

/**
 * The entry among the bundled modules: `wanted` (the name the wrangler config leads to)
 * when it exists and exports a handler; otherwise a top-level file that does. Chunks in
 * folders (assets/, chunks/) are never the entry. Null when no file could be it.
 */
export function entryModule(modules: readonly WorkerModule[], wanted: string): string | null {
  const esm = modules.filter((m) => m.type === 'esm')
  const named = esm.find((m) => m.name === wanted)
  if (named && hasDefaultExport(named.content)) return named.name
  const top = esm.filter((m) => !m.name.includes('/') && hasDefaultExport(m.content))
  const usual = USUAL.map((n) => top.find((m) => m.name === n)).find(Boolean)
  if (usual) return usual.name
  return top.length === 1 ? top[0].name : null
}
