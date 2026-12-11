// What a publish sends, and the names Forge keeps for itself. Pure: checks only.

import { z } from 'zod'
import { HttpError } from './cf'
import { VISITS_BINDING } from './visits'

/** Step 1's file list: path to content hash and size. */
export const Manifest = z
  .record(
    z.string().regex(/^\/[^\0]{0,1023}$/),
    z.object({
      hash: z.string().regex(/^[0-9a-f]{32}$/),
      size: z
        .number()
        .int()
        .min(0)
        .max(25 * 1024 * 1024)
    })
  )
  .refine(
    (m) => Object.keys(m).length > 0 && Object.keys(m).length <= 20_000,
    'The site has no files, or too many.'
  )

/** A site's built server code (TanStack Start, or Vite + Hono). */
export const Worker = z.object({
  mainModule: z.string().regex(/^[\w./-]{1,200}$/),
  modules: z
    .array(
      z.object({
        name: z.string().regex(/^[\w./-]{1,300}$/),
        type: z.enum(['esm', 'wasm', 'text', 'json']),
        content: z.string().max(12_000_000)
      })
    )
    .min(1)
    .max(500),
  compatibilityDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  compatibilityFlags: z
    .array(z.string().max(60))
    .max(20)
    .default([])
    // The counter keeps its bindings from the site's code by passing a smaller env; an
    // importable env (`import { env } from 'cloudflare:workers'`) would go around that.
    .refine(
      (f) => !f.includes('allow_importable_env'),
      'Sites on Forge can’t use allow_importable_env.'
    )
})

/** Step 2's request: the upload token, and the site's server code and settings. */
export const FinishBody = z.object({
  jwt: z.string().min(10).max(10_000),
  spa: z.boolean().default(true),
  projectId: z.string().max(100).nullable().default(null),
  // A site with server code (TanStack Start, or Vite + Hono): its built Worker.
  worker: Worker.nullable().default(null),
  // How the platform serves files for that Worker (from its wrangler.json).
  assetsConfig: z.record(z.string(), z.unknown()).nullable().default(null),
  // Connections the site's own code asks for (e.g. Next.js via OpenNext). Only safe
  // kinds: its files, image resizing, plain settings, and links back to itself.
  bindings: z
    .object({
      assets: z
        .string()
        .regex(/^[A-Z_][A-Z0-9_]{0,63}$/)
        .nullable()
        .default(null),
      images: z
        .string()
        .regex(/^[A-Z_][A-Z0-9_]{0,63}$/)
        .nullable()
        .default(null),
      self: z
        .array(z.string().regex(/^[A-Z_][A-Z0-9_]{0,63}$/))
        .max(5)
        .default([]),
      vars: z.record(z.string().regex(/^[A-Z_][A-Z0-9_]{0,63}$/), z.string().max(5_000)).default({})
    })
    .default({ assets: null, images: null, self: [], vars: {} }),
  // Server secrets from the project's .env.local: passed straight to Cloudflare's
  // encrypted secret storage for this site only; Forge Cloud never stores them.
  secrets: z
    .record(z.string().regex(/^[A-Z_][A-Z0-9_]{0,63}$/), z.string().max(5_000))
    .refine((r) => Object.keys(r).length <= 64, 'Too many secrets.')
    .default({})
})

/** The parsed step 2 request. */
export type FinishRequest = z.infer<typeof FinishBody>

export const FORGE_ENTRY = 'forge-entry.js'
// Parts of the upload and bindings that Forge adds itself. A site's own module or binding
// with one of these names would sit next to Forge's in the same upload, and which one
// Cloudflare keeps isn't something Forge should leave to chance.
const RESERVED_PARTS = new Set(['metadata', FORGE_ENTRY])
const RESERVED_BINDINGS = new Set([VISITS_BINDING, 'FORGE_VISIT_SALT'])

/** Refuses module and binding names Forge uses itself, and a name used twice. */
export function checkReservedNames(
  worker: { modules: { name: string }[] } | null,
  bindings: {
    assets: string | null
    images: string | null
    self: string[]
    vars: Record<string, string>
  },
  secrets: Record<string, string>
): void {
  for (const m of worker?.modules ?? []) {
    if (RESERVED_PARTS.has(m.name.replace(/^(\.\/)+/, '').toLowerCase()))
      throw new HttpError(400, `A server file can’t be called “${m.name}”: Forge uses that name.`)
  }
  const names = [
    bindings.assets ?? 'ASSETS',
    ...(bindings.images ? [bindings.images] : []),
    ...bindings.self,
    ...Object.keys(bindings.vars),
    ...Object.keys(secrets)
  ]
  const seen = new Set<string>()
  for (const n of names) {
    if (RESERVED_BINDINGS.has(n))
      throw new HttpError(400, `The site can’t use the name ${n}: Forge uses it.`)
    if (seen.has(n))
      throw new HttpError(400, `The site uses the name ${n} for two different things.`)
    seen.add(n)
  }
}
