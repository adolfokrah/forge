// Publishing straight onto your own domain: what counts as a domain, and the free
// address Forge derives from it (every site has one; it forwards to the domain once live).

const DOMAIN = /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i

/** Tidies what someone typed: no scheme, path, spaces or trailing dot. */
export const cleanDomain = (input: string): string =>
  input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/\s+/g, '')
    .replace(/\.$/, '')

/** True for something like www.bakery.com or bakery.co.uk. */
export const isDomain = (input: string): boolean => DOMAIN.test(cleanDomain(input))

/** The free address for a domain: www.bakery.com → bakery, shop.bakery.com → shop-bakery. */
export function nameFromDomain(input: string): string {
  const labels = cleanDomain(input).split('.').filter(Boolean)
  if (labels[0] === 'www') labels.shift()
  // Drop the ending: the last label, or the last two for the likes of co.uk / com.au.
  const ending = labels.length > 2 && labels[labels.length - 2].length <= 3 ? 2 : 1
  const kept = labels.length > ending ? labels.slice(0, -ending) : labels.slice(0, 1)
  return (
    kept
      .join('-')
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'my-site'
  )
}
