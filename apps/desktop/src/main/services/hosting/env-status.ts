import { createHash } from 'crypto'
import type { EnvVar, LiveEnvRow } from '@shared/models'

// Which .env.local values the live site has. Values are compared by fingerprint: Forge
// Cloud keeps a fingerprint of each server secret it was given (never the value), and
// the app keeps one of each VITE_ value it built into the page.

/** The fingerprint of one value; Forge Cloud computes the same one (site-env.ts there). */
export const fingerprint = (key: string, value: string): string =>
  createHash('sha256').update(`${key}=${value}`).digest('hex')

/** VITE_ values are built into the page by the build; the rest go to the server. */
export const isPageKey = (key: string): boolean => key.startsWith('VITE_')

/** The values that end up in the page, by name, as fingerprints. */
export function pageFingerprints(vars: EnvVar[]): Record<string, string> {
  return Object.fromEntries(
    vars.filter((v) => v.value && isPageKey(v.key)).map((v) => [v.key, fingerprint(v.key, v.value)])
  )
}

/** What the live site has: server secret fingerprints by name, and whether it runs server code. */
export interface LiveSecrets {
  secrets: Record<string, string>
  server: boolean
}

/**
 * Each local value against the live site, in .env.local order, then values the live site
 * still has but .env.local no longer does. Empty values are never published, so they
 * count as absent.
 */
export function compareEnv(
  local: EnvVar[],
  live: LiveSecrets,
  page: Record<string, string>
): LiveEnvRow[] {
  const values = new Map<string, string>()
  for (const v of local) if (v.value) values.set(v.key, v.value)
  const rows: LiveEnvRow[] = []
  for (const [key, value] of values) {
    const where = isPageKey(key) ? 'page' : 'server'
    const expected = where === 'page' ? page[key] : live.secrets[key]
    const state =
      where === 'server' && !live.server
        ? 'unused'
        : expected === undefined
          ? 'unpublished'
          : expected === fingerprint(key, value)
            ? 'live'
            : 'changed'
    rows.push({ key, state, where })
  }
  for (const key of Object.keys(live.secrets))
    if (!values.has(key)) rows.push({ key, state: 'removed', where: 'server' })
  for (const key of Object.keys(page))
    if (!values.has(key)) rows.push({ key, state: 'removed', where: 'page' })
  return rows
}
