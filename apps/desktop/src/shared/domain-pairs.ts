// A bare domain and its www (bakery.com and www.bakery.com) connect together, count as one
// domain, and one forwards to the other. Forge Cloud keeps the same rule (apps/cloud).

/** True for a root domain: bakery.com, bakery.co.uk. */
export function isApexDomain(host: string): boolean {
  const parts = host.split('.')
  return (
    parts.length === 2 ||
    (parts.length === 3 && /^(co|com|org|net|ac|gov|edu)$/.test(parts[1]) && parts[2].length === 2)
  )
}

/** The bare domain a hostname counts as: www.bakery.com counts as bakery.com. */
export function domainUnit(host: string): string {
  return host.startsWith('www.') && isApexDomain(host.slice(4)) ? host.slice(4) : host
}

/** How many domains these hostnames count as. */
export function domainUnits(hosts: string[]): number {
  return new Set(hosts.map(domainUnit)).size
}
