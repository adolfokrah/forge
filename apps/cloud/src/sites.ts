// Published sites, stored in KV: `site:<name>` → record, `owner:<github id>:<name>` → '1'.

import { nameOp } from './name-lock'
import type { SiteEnv } from './site-env'

export interface SiteRecord {
  name: string
  owner: number
  ownerLogin: string
  projectId: string | null
  /** Compressed size of its server code at the last publish; 0 for a static site. */
  serverBytes?: number
  /** Customer domains connected to it (Pro). */
  domains?: string[]
  /**
   * false: a bare domain and its www both serve the site, neither forwards to the other.
   * Unset: the first one listed is the main address and the other forwards to it.
   */
  forwardPairs?: boolean
  /** The month (YYYY-MM) the site was paused in, and why. */
  paused?: string
  /** free: over the free allowance; cap: the owner's spending limit was reached. */
  pausedFor?: 'free' | 'cap'
  /** The versions that were live before the paused page, restored on resume. */
  pausedFrom?: { version_id: string; percentage: number }[]
  /** When its visit counter started tagging visits (see visits.ts); unset for sites last published before that. */
  visitTagSince?: string
  /** Its server secrets (names and fingerprints) and plain settings at the last publish. */
  env?: SiteEnv
  /** The Worker route for <name>.forge-app.site (site-address.ts); unset for older sites. */
  routeId?: string
  createdAt: string
  updatedAt: string
}

export const siteKey = (name: string): string => `site:${name}`
export const ownerKey = (owner: number, name: string): string => `owner:${owner}:${name}`

export async function getSite(
  env: { SITES: KVNamespace },
  name: string
): Promise<SiteRecord | null> {
  return env.SITES.get<SiteRecord>(siteKey(name), 'json')
}

export async function putSite(env: { SITES: KVNamespace }, site: SiteRecord): Promise<void> {
  await env.SITES.put(siteKey(site.name), JSON.stringify(site))
}

/** The records behind one page of an owner's index keys (some may be gone or someone else's). */
export async function indexedSites(
  env: { SITES: KVNamespace },
  owner: number
): Promise<(SiteRecord | null)[]> {
  const list = await env.SITES.list({ prefix: `owner:${owner}:` })
  const sites = await Promise.all(list.keys.map((k) => getSite(env, k.name.split(':')[2])))
  return sites
}

/**
 * One person's sites. An index key can outlive its site (a name that changed hands, or two
 * first publishes racing), so only records that still belong to them count.
 */
export async function sitesOf(env: { SITES: KVNamespace }, owner: number): Promise<SiteRecord[]> {
  const names: string[] = []
  let cursor: string | undefined
  do {
    const page = await env.SITES.list({ prefix: `owner:${owner}:`, cursor })
    names.push(...page.keys.map((k) => k.name.split(':')[2]))
    cursor = page.list_complete ? undefined : page.cursor
  } while (cursor)
  return (await Promise.all(names.map((n) => getSite(env, n)))).filter(
    (s): s is SiteRecord => !!s && s.owner === owner
  )
}

/** Everyone who has a published site. */
export async function allOwners(env: { SITES: KVNamespace }): Promise<number[]> {
  const owners = new Set<number>()
  let cursor: string | undefined
  do {
    const page = await env.SITES.list({ prefix: 'owner:', cursor })
    for (const k of page.keys) owners.add(Number(k.name.split(':')[1]))
    cursor = page.list_complete ? undefined : page.cursor
  } while (cursor)
  return [...owners].filter((n) => Number.isFinite(n))
}

/** Only server code costs anything; plain pages and files are free. */
export const isBillable = (s: SiteRecord): boolean => (s.serverBytes ?? 0) > 0

/* ---------- holding a name ---------- */

// The Durable Object in name-lock.ts decides who holds a name; KV only stores the records.

export interface NamesEnv {
  SITES: KVNamespace
  NAMES: DurableObjectNamespace
}

/** True when this owner may take the new name now; false when someone else holds it. */
export async function reserveName(env: NamesEnv, name: string, owner: number): Promise<boolean> {
  if (!(await nameOp(env.NAMES, name, 'reserve', owner))) return false
  // A site from before the lock existed is only in KV.
  const site = await getSite(env, name)
  if (site && site.owner !== owner) {
    await nameOp(env.NAMES, name, 'release', owner)
    return false
  }
  return true
}

/** The site is live: the name is this owner's until they delete it. */
export const commitName = (env: NamesEnv, name: string, owner: number): Promise<boolean> =>
  nameOp(env.NAMES, name, 'commit', owner)

/** A publish that didn't finish: let others have the name again. */
export const releaseName = async (env: NamesEnv, name: string, owner: number): Promise<void> => {
  await nameOp(env.NAMES, name, 'release', owner)
}

/** The site was deleted. */
export const freeName = async (env: NamesEnv, name: string, owner: number): Promise<void> => {
  await nameOp(env.NAMES, name, 'free', owner)
}
