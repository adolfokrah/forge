// Which of a site's server modules Forge's entry (visits.ts) imports and runs. It must
// have a default export (the `{ fetch }` handler): with any other file the published site
// answers every request with "Worker threw exception". Older Forge apps sometimes sent a
// page chunk (assets/about-….js) when Wrangler named the bundle index.js, so the name
// the app sends is checked and, when it can't be the entry, the real one is used.

import { HttpError } from './cf'
import type { FinishRequest } from './deploy-request'

type Worker = NonNullable<FinishRequest['worker']>

/** True when the code has an ES default export (`export default` or `export { x as default }`). */
export const hasDefaultExport = (code: string): boolean =>
  /\bexport\s+default\b/.test(code) || /\bexport\s*\{[^}]*\bas\s+default\b/.test(code)

/** Entry file names bundlers use, most common first. */
const USUAL = ['index.js', 'index.mjs', 'worker.js', '_worker.js', 'server.js', 'main.js']

/** The module to run: the one named, if it exports a handler; otherwise a top-level file that does. */
export function entryModule(worker: Worker): string {
  const esm = worker.modules.filter((m) => m.type === 'esm')
  const named = esm.find((m) => m.name === worker.mainModule.replace(/^\.\//, ''))
  if (named && hasDefaultExport(named.content)) return named.name
  const top = esm.filter((m) => !m.name.includes('/') && hasDefaultExport(m.content))
  const usual = USUAL.map((n) => top.find((m) => m.name === n)).find(Boolean)
  if (usual) return usual.name
  if (top.length === 1) return top[0].name
  throw new HttpError(
    400,
    'The site’s server code has no entry Forge can run: no file has a default export with a fetch handler.'
  )
}
