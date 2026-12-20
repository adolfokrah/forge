import type { SiteDomain } from './models'

// A bare domain and its www (bakery.com and www.bakery.com) connect together, count as one
// domain, and one forwards to the other. Forge Cloud decides which hostnames pair (by the
// public list of domain endings) and says so in each domain's `unit`.

type Domain = Pick<SiteDomain, 'hostname' | 'unit'>

const unitOf = (d: Domain): string => d.unit ?? d.hostname

/** How many domains these count as: a bare domain and its www count once. */
export function domainUnits(domains: Domain[]): number {
  return new Set(domains.map(unitOf)).size
}

/** The other half of a domain's pair among these, if it's there. */
export function pairedWith(domains: Domain[], d: Domain): string | null {
  return domains.find((o) => o.hostname !== d.hostname && unitOf(o) === unitOf(d))?.hostname ?? null
}

/** The domains grouped by what they count as: a bare domain and its www are one group, in the order listed. */
export function groupDomains<T extends Domain>(domains: T[]): T[][] {
  const groups = new Map<string, T[]>()
  for (const d of domains) groups.set(unitOf(d), [...(groups.get(unitOf(d)) ?? []), d])
  return [...groups.values()]
}
