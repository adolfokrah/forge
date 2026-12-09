// Customers' own domains (like www.bakery.com) for sites on Forge Pro, through
// Cloudflare for SaaS. The customer adds one CNAME to SAAS_TARGET at their domain
// provider; Cloudflare checks it, issues the certificate and renews it. A Worker
// route on our zone sends that domain straight to the site's own Worker, so the
// site sees its real address and nothing runs in between.

import { cfZone, HttpError, type CfEnv } from './cf'
import { getSite, putSite } from './sites'

export interface DomainEnv extends CfEnv {
  SITES: KVNamespace
  /** What customers point their CNAME at, e.g. sites.<our domain>. Empty until set up. */
  SAAS_TARGET?: string
}

/** How many domains one site can have. */
export const MAX_DOMAINS_PER_SITE = 3

/**
 * Anyone on Pro can add any domain, before proving they own it. So a claim whose domain
 * never pointed here (Cloudflare never confirmed it) lapses after this long, and the
 * next person to add the domain gets it.
 */
export const UNCONFIRMED_CLAIM_MS = 72 * 3_600_000

export interface DomainRecord {
  hostname: string
  site: string
  owner: number
  customHostnameId: string
  routeId: string
  createdAt: string
}

export type DomainState = 'dns' | 'certificate' | 'live' | 'failed'

export interface DomainStatus {
  hostname: string
  state: DomainState
  /** Plain words for the person, e.g. what Cloudflare is waiting for. */
  message: string
  /** The record to add at their domain provider. */
  record: { type: 'CNAME'; name: string; value: string }
  /** True for a root domain (bakery.com), which needs a provider that allows a CNAME there. */
  apex: boolean
}

const domainKey = (host: string): string => `domain:${host}`

export const domainsReady = (env: DomainEnv): boolean => !!env.SAAS_ZONE_ID && !!env.SAAS_TARGET

/** Lowercases and checks a domain; returns a reason when it can't be used. */
export function checkHostname(input: string, env: DomainEnv): { host: string } | { problem: string } {
  const host = input.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/\.$/, '')
  if (!host) return { problem: 'Type your domain, like www.bakery.com.' }
  if (host.length > 253 || !/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host))
    return { problem: 'That doesn’t look like a domain. Use something like www.bakery.com.' }
  const ours = [env.SAAS_TARGET?.split('.').slice(-2).join('.'), 'workers.dev', 'forge-live.workers.dev']
  if (ours.some((d) => d && (host === d || host.endsWith(`.${d}`))))
    return { problem: 'Use a domain you own.' }
  return { host }
}

/** Two labels (bakery.com) or a common two-part ending (bakery.co.uk) means the root. */
export const isApex = (host: string): boolean => {
  const parts = host.split('.')
  return parts.length === 2 || (parts.length === 3 && /^(co|com|org|net|ac|gov|edu)$/.test(parts[1]) && parts[2].length === 2)
}

interface CustomHostname {
  id: string
  status: string
  ssl?: { status?: string; validation_errors?: { message: string }[] }
  verification_errors?: string[]
}

function describe(host: string, ch: CustomHostname | null, env: DomainEnv): DomainStatus {
  const record = { type: 'CNAME' as const, name: host, value: env.SAAS_TARGET ?? '' }
  const base = { hostname: host, record, apex: isApex(host) }
  if (!ch) return { ...base, state: 'failed', message: 'Cloudflare lost this domain. Remove it and add it again.' }
  const ssl = ch.ssl?.status ?? ''
  if (['blocked', 'moved', 'deleted', 'pending_blocked', 'test_failed'].includes(ch.status) || /timed_out|expired/.test(ssl))
    return {
      ...base,
      state: 'failed',
      message:
        ch.verification_errors?.[0] ??
        ch.ssl?.validation_errors?.[0]?.message ??
        'Cloudflare couldn’t check this domain. Make sure the CNAME record is right, then remove the domain and add it again.'
    }
  if (ch.status === 'active' && ssl === 'active')
    return { ...base, state: 'live', message: `Live at https://${host}` }
  if (ch.status === 'active')
    return { ...base, state: 'certificate', message: 'Your domain points to Forge. Getting its security certificate (https)…' }
  return {
    ...base,
    state: 'dns',
    message: 'Waiting for the DNS record. Changes at your domain provider can take from a few minutes to a few hours.'
  }
}

export async function domainStatus(env: DomainEnv, host: string): Promise<DomainStatus> {
  const rec = await env.SITES.get<DomainRecord>(domainKey(host), 'json')
  if (!rec) throw new HttpError(404, 'That domain isn’t connected.')
  const ch = await cfZone<CustomHostname>(env, `/custom_hostnames/${rec.customHostnameId}`).catch(() => null)
  return describe(host, ch, env)
}

/** Connects a domain to a site (the caller has checked ownership and plan). */
export async function addDomain(
  env: DomainEnv,
  host: string,
  site: string,
  owner: number,
  script: string
): Promise<DomainStatus> {
  const taken = await env.SITES.get<DomainRecord>(domainKey(host), 'json')
  if (taken && (taken.owner !== owner || taken.site !== site)) {
    if (!(await releaseUnconfirmed(env, taken)))
      throw new HttpError(409, `${host} is already connected to another site on Forge.`)
  } else if (taken) return domainStatus(env, host)

  const ch = await cfZone<CustomHostname>(env, '/custom_hostnames', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // HTTP validation: once the CNAME points here, Cloudflare checks and issues the certificate itself.
    body: JSON.stringify({ hostname: host, ssl: { method: 'http', type: 'dv', settings: { min_tls_version: '1.2' } } })
  })
  let route: { id: string }
  try {
    route = await cfZone<{ id: string }>(env, '/workers/routes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pattern: `${host}/*`, script })
    })
  } catch (e) {
    await cfZone(env, `/custom_hostnames/${ch.id}`, { method: 'DELETE' }).catch(() => undefined)
    throw e
  }
  const rec: DomainRecord = {
    hostname: host,
    site,
    owner,
    customHostnameId: ch.id,
    routeId: route.id,
    createdAt: new Date().toISOString()
  }
  await env.SITES.put(domainKey(host), JSON.stringify(rec))
  return describe(host, ch, env)
}

const gone = (e: unknown): void => {
  if (!/not found|does not exist|1436|7003|10007/i.test(String(e))) throw e
}

async function disconnect(env: DomainEnv, rec: DomainRecord): Promise<void> {
  await cfZone(env, `/workers/routes/${rec.routeId}`, { method: 'DELETE' }).catch(gone)
  await cfZone(env, `/custom_hostnames/${rec.customHostnameId}`, { method: 'DELETE' }).catch(gone)
  await env.SITES.delete(domainKey(rec.hostname))
}

/** Frees someone else's claim on a domain if it lapsed (see UNCONFIRMED_CLAIM_MS). */
async function releaseUnconfirmed(env: DomainEnv, rec: DomainRecord, now = Date.now()): Promise<boolean> {
  if (now - Date.parse(rec.createdAt) < UNCONFIRMED_CLAIM_MS) return false
  const ch = await cfZone<CustomHostname>(env, `/custom_hostnames/${rec.customHostnameId}`).catch(() => null)
  if (ch?.status === 'active') return false
  await disconnect(env, rec)
  const site = await getSite(env, rec.site)
  if (site?.domains?.includes(rec.hostname))
    await putSite(env, { ...site, domains: site.domains.filter((h) => h !== rec.hostname) })
  return true
}

/** Disconnects a domain; the customer's DNS record then simply stops working. With `site`, only from that site. */
export async function removeDomain(env: DomainEnv, host: string, owner: number, site?: string): Promise<void> {
  const rec = await env.SITES.get<DomainRecord>(domainKey(host), 'json')
  if (!rec) return
  if (rec.owner !== owner) throw new HttpError(403, 'That domain belongs to someone else.')
  // Connected to another of their sites: leave it there.
  if (site !== undefined && rec.site !== site) return
  await disconnect(env, rec)
}
