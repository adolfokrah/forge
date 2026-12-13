import type { DnsRecord, SiteDomain } from '@shared/models'

/**
 * The name to type at a domain provider, which wants it relative to the domain they sold:
 * "www" for www.bakery.com, "_forge-verify.www" for its proof, "@" for the root itself.
 */
const TWO_PART_TLDS = new Set(['co', 'com', 'org', 'net', 'ac', 'gov', 'edu'])

/** The domain that was bought: bakery.com, or bakery.co.uk; an apex is the whole name. */
function zoneOf(host: string, apex: boolean): string {
  if (apex) return host
  const parts = host.split('.')
  const second = parts[parts.length - 2]
  const ending = parts.length > 2 && second?.length === 2 && TWO_PART_TLDS.has(second) ? 3 : 2
  return parts.slice(-ending).join('.')
}

export function providerName(name: string, d: Pick<SiteDomain, 'hostname' | 'apex'>): string {
  const zone = zoneOf(d.hostname, d.apex)
  if (name === zone) return '@'
  return name.endsWith(`.${zone}`) ? name.slice(0, -(zone.length + 1)) : name
}

/** Every record to add; servers from before proofs only send the CNAME. */
export const recordsOf = (d: SiteDomain): DnsRecord[] => d.records ?? [d.record]
