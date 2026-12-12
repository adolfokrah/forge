// What a site runs with, recorded at publish: the names of its server secrets with a
// fingerprint of each value (never the value), and its plain settings. The app compares
// these with the project's .env.local to say what is live.

import { sha256 } from './hash'
import type { SiteRecord } from './sites'

export interface SiteEnv {
  /** Secret name → fingerprint of its value (see `fingerprint`). */
  secrets: Record<string, string>
  /** Plain settings from the site's own config (names only). */
  vars: string[]
}

/** What the app gets back: everything above, plus whether the record exists at all. */
export interface LiveEnvView {
  /** False for sites last published by an older Forge, which recorded nothing. */
  known: boolean
  publishedAt: string
  /** The site has server code; without it, server secrets aren't used anywhere. */
  server: boolean
  secrets: { name: string; hash: string }[]
  vars: string[]
}

/** The fingerprint of one value. The app computes the same one to compare. */
export const fingerprint = (name: string, value: string): Promise<string> =>
  sha256(`${name}=${value}`)

/** Builds the record saved with a site. */
export async function envRecord(
  secrets: Record<string, string>,
  vars: Record<string, string>
): Promise<SiteEnv> {
  const names = Object.keys(secrets).sort()
  const hashes = await Promise.all(names.map((n) => fingerprint(n, secrets[n])))
  return {
    secrets: Object.fromEntries(names.map((n, i) => [n, hashes[i]])),
    vars: Object.keys(vars).sort()
  }
}

/** The record as the app sees it. */
export function envView(site: SiteRecord): LiveEnvView {
  const env = site.env
  return {
    known: !!env,
    publishedAt: site.updatedAt,
    server: (site.serverBytes ?? 0) > 0,
    secrets: Object.entries(env?.secrets ?? {}).map(([name, hash]) => ({ name, hash })),
    vars: env?.vars ?? []
  }
}
