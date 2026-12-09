import type { DnsRecord, SiteDomain } from '@shared/models'

/**
 * The name to type at a domain provider, which wants it relative to the domain they sold:
 * "www" for www.bakery.com, "_forge-verify.www" for its proof, "@" for the root itself.
 */
export function providerName(name: string, d: Pick<SiteDomain, 'hostname' | 'apex'>): string {
  const zone = d.apex ? d.hostname : d.hostname.split('.').slice(1).join('.')
  if (name === zone) return '@'
  return name.endsWith(`.${zone}`) ? name.slice(0, -(zone.length + 1)) : name
}

/** Every record to add; servers from before proofs only send the CNAME. */
export const recordsOf = (d: SiteDomain): DnsRecord[] => d.records ?? [d.record]
