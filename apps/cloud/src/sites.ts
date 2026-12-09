// Published sites, stored in KV: `site:<name>` → record, `owner:<github id>:<name>` → '1'.

export interface SiteRecord {
  name: string
  owner: number
  ownerLogin: string
  projectId: string | null
  /** Compressed size of its server code at the last publish; 0 for a static site. */
  serverBytes?: number
  /** Customer domains connected to it (Pro). */
  domains?: string[]
  /** The month (YYYY-MM) the site was paused in, and why. */
  paused?: string
  /** free: over the free allowance; cap: the owner's spending limit was reached. */
  pausedFor?: 'free' | 'cap'
  /** The versions that were live before the paused page, restored on resume. */
  pausedFrom?: { version_id: string; percentage: number }[]
  /** When its visit counter started tagging visits (see visits.ts); unset for sites last published before that. */
  visitTagSince?: string
  createdAt: string
  updatedAt: string
}

export const siteKey = (name: string): string => `site:${name}`
export const ownerKey = (owner: number, name: string): string => `owner:${owner}:${name}`

export async function getSite(env: { SITES: KVNamespace }, name: string): Promise<SiteRecord | null> {
  return env.SITES.get<SiteRecord>(siteKey(name), 'json')
}

export async function putSite(env: { SITES: KVNamespace }, site: SiteRecord): Promise<void> {
  await env.SITES.put(siteKey(site.name), JSON.stringify(site))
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

/* ---------- reserving a new name ---------- */

// Taking a name is a read then a write, and KV has no compare-and-set, so two first
// publishes of the same new name could both pass the check and the later one would replace
// the earlier one's Worker. A short claim, re-read after a pause, makes that window tiny:
// whoever's claim is still there after the pause gets the name; the other is refused.

export const claimKey = (name: string): string => `claim:${name}`

interface Claim {
  owner: number
  at: string
}

const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

/** True when this owner may take the new name now; false when someone else is taking it. */
export async function reserveName(
  env: { SITES: KVNamespace },
  name: string,
  owner: number,
  settleMs = 750
): Promise<boolean> {
  const held = await env.SITES.get<Claim>(claimKey(name), 'json')
  if (held && held.owner !== owner) return false
  await env.SITES.put(claimKey(name), JSON.stringify({ owner, at: new Date().toISOString() }), {
    expirationTtl: 120
  })
  await pause(settleMs)
  const [site, claim] = await Promise.all([getSite(env, name), env.SITES.get<Claim>(claimKey(name), 'json')])
  return !(site && site.owner !== owner) && !(claim && claim.owner !== owner)
}

/** Drops this owner's claim once their site record is written. */
export async function releaseName(env: { SITES: KVNamespace }, name: string, owner: number): Promise<void> {
  const claim = await env.SITES.get<Claim>(claimKey(name), 'json')
  if (claim?.owner === owner) await env.SITES.delete(claimKey(name))
}
