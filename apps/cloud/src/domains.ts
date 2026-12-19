// Customers' own domains (like www.bakery.com) for sites on Forge Pro, through
// Cloudflare for SaaS. The customer adds two records at their domain provider: a TXT
// record with a token only they were given, which proves they control the domain, and a
// CNAME to SAAS_TARGET. Until the TXT record checks out, the domain is only a pending
// claim that blocks nobody. Once it does, Forge connects it: Cloudflare checks the CNAME,
// issues the certificate and renews it, and a Worker route on our zone sends the domain
// straight to the site's own Worker, so the site sees its real address and nothing runs
// in between.

import { cfZone, HttpError, type CfEnv } from './cf'
import { getSite, putSite } from './sites'
import { getDomain } from 'tldts'
import { workerName } from './names'

export interface DomainEnv extends CfEnv {
  SITES: KVNamespace
  /** What customers point their CNAME at, e.g. sites.<our domain>. Empty until set up. */
  SAAS_TARGET?: string
}

/** How long an unproven claim waits for its TXT record before it's forgotten. */
export const PENDING_TTL_S = 7 * 86_400

/** A connected domain: the lock that sends it to one site. */
export interface DomainRecord {
  hostname: string
  site: string
  owner: number
  customHostnameId: string
  routeId: string
  createdAt: string
  /** The TXT token that proved control. Absent on domains connected before proofs. */
  token?: string
}

/** Someone asked for a domain and hasn't proved they control it yet. Locks nothing. */
export interface PendingClaim {
  hostname: string
  site: string
  owner: number
  token: string
  createdAt: string
}

export type DomainState = 'verify' | 'dns' | 'certificate' | 'live' | 'failed'

export interface DnsRecord {
  type: 'TXT' | 'CNAME'
  name: string
  value: string
}

export interface DomainStatus {
  hostname: string
  state: DomainState
  /** Plain words for the person, e.g. what Cloudflare is waiting for. */
  message: string
  /** The CNAME to add at their domain provider. */
  record: DnsRecord & { type: 'CNAME' }
  /** Every record to add: the TXT proof (while it's still needed) and the CNAME. */
  records: DnsRecord[]
  /** True for a root domain (bakery.com), which needs a provider that allows a CNAME there. */
  apex: boolean
  /** The bare domain it counts as (www.bakery.com counts as bakery.com), for the app's count. */
  unit: string
}

const domainKey = (host: string): string => `domain:${host}`
const pendingPrefix = (host: string): string => `domain-pending:${host}:`
const pendingKey = (host: string, owner: number): string => `${pendingPrefix(host)}${owner}`

export const proofName = (host: string): string => `_forge-verify.${host}`
export const proofValue = (token: string): string => `forge-verify=${token}`

function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * The TXT values published for `_forge-verify.<host>`, read through Cloudflare's DNS over
 * HTTPS; null when the lookup itself failed (as opposed to finding no record).
 */
export async function proofRecords(host: string): Promise<string[] | null> {
  const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(proofName(host))}&type=TXT`
  const res = await fetch(url, { headers: { accept: 'application/dns-json' } }).catch(() => null)
  if (!res?.ok) return null
  const body = (await res.json().catch(() => null)) as {
    Status?: number
    Answer?: { type: number; data: string }[]
  } | null
  // DNS status 0 is an answer and 3 (NXDOMAIN) is "no such record"; anything else is a failed lookup.
  if (!body || (body.Status !== undefined && body.Status !== 0 && body.Status !== 3)) return null
  // A TXT answer is one or more quoted strings ("a" "b"); join them like resolvers do.
  return (body?.Answer ?? [])
    .filter((a) => a.type === 16)
    .map((a) =>
      (a.data.match(/"((?:[^"\\]|\\.)*)"/g) ?? [a.data])
        .map((p) => p.replace(/^"|"$/g, ''))
        .join('')
    )
}

/** True when the domain publishes this exact token; null when DNS couldn't be checked. */
export async function proves(host: string, token: string): Promise<boolean | null> {
  const records = await proofRecords(host)
  return records === null ? null : records.includes(proofValue(token))
}

export const domainsReady = (env: DomainEnv): boolean => !!env.SAAS_ZONE_ID && !!env.SAAS_TARGET

/** Lowercases and checks a domain; returns a reason when it can't be used. */
export function checkHostname(
  input: string,
  env: DomainEnv
): { host: string } | { problem: string } {
  const host = input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/\.$/, '')
  if (!host) return { problem: 'Type your domain, like www.bakery.com.' }
  if (host.length > 253 || !/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host))
    return { problem: 'That doesn’t look like a domain. Use something like www.bakery.com.' }
  const ours = [
    env.SAAS_TARGET?.split('.').slice(-2).join('.'),
    'workers.dev',
    'forge-live.workers.dev'
  ]
  if (ours.some((d) => d && (host === d || host.endsWith(`.${d}`))))
    return { problem: 'Use a domain you own.' }
  return { host }
}

/** A root domain (bakery.com, bakery.co.uk, bakery.id.au), by the public list of endings. */
export const isApex = (host: string): boolean => getDomain(host) === host

/**
 * The other half of a domain's pair: www.bakery.com for bakery.com and back. Both are
 * connected together, count as one domain, and one forwards to the other. Other
 * subdomains (shop.bakery.com) have none.
 */
export function partnerHost(host: string): string | null {
  const root = getDomain(host)
  if (!root) return null
  if (host === root) return `www.${root}`
  if (host === `www.${root}`) return root
  return null
}

/** The bare domain a hostname counts as: www.bakery.com counts as bakery.com. */
export function domainUnit(host: string): string {
  const root = getDomain(host)
  return root && host === `www.${root}` ? root : host
}

/** How many domains these hostnames count as: a bare domain and its www count once. */
export function domainUnits(hosts: string[]): number {
  return new Set(hosts.map(domainUnit)).size
}

/** Whether a hostname is part of a domain these hostnames already count. */
export function countedIn(hosts: string[], host: string): boolean {
  return hosts.some((h) => domainUnit(h) === domainUnit(host))
}

/**
 * Where each of a site's own domains forwards: to the other half of its pair, the first one
 * listed (the one the person typed) when it's live, else nowhere. A domain only ever forwards
 * within its pair, and a pair is added and removed together, so a forward never points at a
 * domain the site no longer has.
 */
export function pairRedirects(hosts: string[], live: Set<string>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const host of hosts) {
    const main = hosts.find((h) => domainUnit(h) === domainUnit(host))
    if (main && main !== host && live.has(main)) out[host] = main
  }
  return out
}

interface CustomHostname {
  id: string
  status: string
  ssl?: { status?: string; validation_errors?: { message: string }[] }
  verification_errors?: string[]
}

function base(host: string, env: DomainEnv, token?: string) {
  const record = { type: 'CNAME' as const, name: host, value: env.SAAS_TARGET ?? '' }
  const proof: DnsRecord[] = token
    ? [{ type: 'TXT', name: proofName(host), value: proofValue(token) }]
    : []
  return {
    hostname: host,
    record,
    records: [...proof, record],
    apex: isApex(host),
    unit: domainUnit(host)
  }
}

function pendingStatus(host: string, env: DomainEnv, token: string): DomainStatus {
  return {
    ...base(host, env, token),
    state: 'verify',
    message:
      'Add these two records where you bought the domain. Forge checks them for you; changes can take from a few minutes to a few hours.'
  }
}

function describe(
  host: string,
  ch: CustomHostname | null,
  env: DomainEnv,
  token?: string
): DomainStatus {
  const b = base(host, env, token)
  if (!ch)
    return {
      ...b,
      state: 'failed',
      message: 'Cloudflare lost this domain. Remove it and add it again.'
    }
  const ssl = ch.ssl?.status ?? ''
  if (
    ['blocked', 'moved', 'deleted', 'pending_blocked', 'test_failed'].includes(ch.status) ||
    /timed_out|expired/.test(ssl)
  )
    return {
      ...b,
      state: 'failed',
      message:
        ch.verification_errors?.[0] ??
        ch.ssl?.validation_errors?.[0]?.message ??
        'Cloudflare couldn’t check this domain. Make sure the CNAME record is right, then remove the domain and add it again.'
    }
  if (ch.status === 'active' && ssl === 'active')
    return { ...b, state: 'live', message: `Live at https://${host}` }
  if (ch.status === 'active')
    return {
      ...b,
      state: 'certificate',
      message: 'Your domain points to Forge. Getting its security certificate (https)…'
    }
  return {
    ...b,
    state: 'dns',
    message:
      'Waiting for the DNS record. Changes at your domain provider can take from a few minutes to a few hours.'
  }
}

async function cfStatus(env: DomainEnv, rec: DomainRecord): Promise<CustomHostname | null> {
  return cfZone<CustomHostname>(env, `/custom_hostnames/${rec.customHostnameId}`).catch(() => null)
}

/**
 * Where one of a site's domains stands for its owner: connected (Cloudflare's progress),
 * still waiting for its TXT proof, or taken by someone who proved control first.
 */
export async function domainStatus(
  env: DomainEnv,
  host: string,
  owner: number,
  site: string,
  /** Off when the owner isn't on Pro: a pending claim then just waits. */
  verify = true
): Promise<DomainStatus> {
  const rec = await env.SITES.get<DomainRecord>(domainKey(host), 'json')
  if (rec && rec.owner === owner && rec.site === site)
    return describe(host, await cfStatus(env, rec), env, rec.token)
  const pending = await env.SITES.get<PendingClaim>(pendingKey(host, owner), 'json')
  if (pending)
    return verify ? verifyDomain(env, host, owner, site) : pendingStatus(host, env, pending.token)
  return {
    ...base(host, env),
    state: 'failed',
    message: rec
      ? `${host} is connected to another site on Forge. Remove it here, or add it again to prove it's yours.`
      : 'This domain isn’t connected. Remove it and add it again.'
  }
}

/**
 * Asks for a domain. The caller has checked the site, plan and limits. The person gets a
 * TXT record to prove control; nothing is locked or routed until it checks out.
 */
export async function claimDomain(
  env: DomainEnv,
  host: string,
  site: string,
  owner: number
): Promise<DomainStatus> {
  const rec = await env.SITES.get<DomainRecord>(domainKey(host), 'json')
  if (rec && rec.owner === owner && rec.site === site)
    return describe(host, await cfStatus(env, rec), env, rec.token)
  if (rec && rec.owner === owner)
    throw new HttpError(
      409,
      `${host} is already connected to another of your sites. Remove it there first.`
    )
  const existing = await env.SITES.get<PendingClaim>(pendingKey(host, owner), 'json')
  // Asking again keeps the same token, so a record already added keeps working.
  const claim: PendingClaim = {
    hostname: host,
    site,
    owner,
    token: existing?.token ?? newToken(),
    createdAt: existing?.createdAt ?? new Date().toISOString()
  }
  await env.SITES.put(pendingKey(host, owner), JSON.stringify(claim), {
    expirationTtl: PENDING_TTL_S
  })
  return verifyDomain(env, host, owner, site)
}

/**
 * Checks a pending claim's TXT record. Once it's there, the domain is connected to the
 * claimant's site and every other pending claim on it is dropped. A domain someone else
 * already holds moves only when their own proof is gone; a domain connected before proofs
 * existed has none, so it moves to whoever proves control.
 */
export async function verifyDomain(
  env: DomainEnv,
  host: string,
  owner: number,
  site: string
): Promise<DomainStatus> {
  const claim = await env.SITES.get<PendingClaim>(pendingKey(host, owner), 'json')
  if (!claim || claim.site !== site) {
    const rec = await env.SITES.get<DomainRecord>(domainKey(host), 'json')
    if (rec && rec.owner === owner && rec.site === site)
      return describe(host, await cfStatus(env, rec), env, rec.token)
    throw new HttpError(404, 'Add the domain again to get its records.')
  }
  // Only a successful lookup showing the token proves control; a failed one proves nothing.
  if ((await proves(host, claim.token)) !== true) return pendingStatus(host, env, claim.token)

  const held = await env.SITES.get<DomainRecord>(domainKey(host), 'json')
  if (held && !(held.owner === owner && held.site === site)) {
    // When a lookup fails, the current holder keeps the domain: never take it over on an error.
    // A domain connected before proofs existed was never proven, so a proven claim wins it.
    const stillTheirs = held.token ? (await proves(host, held.token)) !== false : false
    if (stillTheirs) {
      return {
        ...pendingStatus(host, env, claim.token),
        message: `${host} is connected to another site on Forge, and its owner's records are still in place.`
      }
    }
    // Unproven, the old owner keeps it listed so they see it moved and can prove it back.
    await release(env, held, !held.token)
  }

  let rec: DomainRecord
  if (held && held.owner === owner && held.site === site) {
    // Connected before proofs existed: keep it, and remember the proof from now on.
    rec = { ...held, token: claim.token }
  } else {
    const ch = await cfZone<CustomHostname>(env, '/custom_hostnames', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // HTTP validation: once the CNAME points here, Cloudflare checks and issues the certificate itself.
      body: JSON.stringify({
        hostname: host,
        ssl: { method: 'http', type: 'dv', settings: { min_tls_version: '1.2' } }
      })
    })
    let route: { id: string }
    try {
      route = await cfZone<{ id: string }>(env, '/workers/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pattern: `${host}/*`, script: workerName(site) })
      })
    } catch (e) {
      await cfZone(env, `/custom_hostnames/${ch.id}`, { method: 'DELETE' }).catch(() => undefined)
      throw e
    }
    rec = {
      hostname: host,
      site,
      owner,
      customHostnameId: ch.id,
      routeId: route.id,
      createdAt: new Date().toISOString(),
      token: claim.token
    }
  }
  await env.SITES.put(domainKey(host), JSON.stringify(rec))
  // The domain is settled: nobody else's pending claim on it can go anywhere now.
  const others = await env.SITES.list({ prefix: pendingPrefix(host) })
  for (const k of others.keys) await env.SITES.delete(k.name)
  return describe(host, await cfStatus(env, rec), env, rec.token)
}

const gone = (e: unknown): void => {
  if (!/not found|does not exist|1436|7003|10007/i.test(String(e))) throw e
}

async function disconnect(env: DomainEnv, rec: DomainRecord): Promise<void> {
  await cfZone(env, `/workers/routes/${rec.routeId}`, { method: 'DELETE' }).catch(gone)
  await cfZone(env, `/custom_hostnames/${rec.customHostnameId}`, { method: 'DELETE' }).catch(gone)
  await env.SITES.delete(domainKey(rec.hostname))
}

/** Takes a domain away from its current site (someone else proved control). */
async function release(env: DomainEnv, rec: DomainRecord, keepListed = false): Promise<void> {
  await disconnect(env, rec)
  if (keepListed) return
  const site = await getSite(env, rec.site)
  if (site?.domains?.includes(rec.hostname))
    await putSite(env, { ...site, domains: site.domains.filter((h) => h !== rec.hostname) })
}

/** Disconnects a domain; the customer's DNS record then simply stops working. With `site`, only from that site. */
/**
 * Takes down every domain still routed to one of the owner's sites, including any that
 * dropped off the site's list (two changes at once), so a deleted site's name can't take
 * them over when someone else publishes it.
 */
export async function removeSiteDomains(
  env: DomainEnv,
  site: string,
  owner: number
): Promise<void> {
  let cursor: string | undefined
  do {
    const page = await env.SITES.list({ prefix: 'domain:', cursor })
    for (const { name } of page.keys) {
      const rec = await env.SITES.get<DomainRecord>(name, 'json')
      if (rec && rec.site === site && rec.owner === owner) await disconnect(env, rec)
    }
    cursor = page.list_complete ? undefined : page.cursor
  } while (cursor)
}

export async function removeDomain(
  env: DomainEnv,
  host: string,
  owner: number,
  site?: string
): Promise<void> {
  await env.SITES.delete(pendingKey(host, owner))
  const rec = await env.SITES.get<DomainRecord>(domainKey(host), 'json')
  // Not connected, or connected to someone else's site: there's nothing of theirs to take down.
  if (!rec || rec.owner !== owner) return
  // Connected to another of their sites: leave it there.
  if (site !== undefined && rec.site !== site) return
  await disconnect(env, rec)
}

/**
 * The site's first live domain, which its free address forwards to; null while none is
 * live. Checked at publish, so the forward starts with the next publish after a domain
 * goes live.
 */
export async function liveDomain(
  env: DomainEnv,
  site: { name: string; owner: number; domains?: string[] }
): Promise<string | null> {
  const live = await liveHosts(env, site)
  return (site.domains ?? []).find((h) => live.has(h)) ?? null
}

/** The site's own domains that are live now. */
export async function liveHosts(
  env: DomainEnv,
  site: { name: string; owner: number; domains?: string[] }
): Promise<Set<string>> {
  const live = new Set<string>()
  for (const host of site.domains ?? []) {
    const status = await domainStatus(env, host, site.owner, site.name, false).catch(() => null)
    if (status?.state === 'live') live.add(host)
  }
  return live
}
