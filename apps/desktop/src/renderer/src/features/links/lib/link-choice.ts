// Where web links open (Forge's browser or the person's own), when they asked Forge to
// remember it for a site. Kept in this window's storage; nothing else depends on it.

export type LinkWhere = 'forge' | 'external'
/** One choice for every link (what "Don't ask again" used to keep). Still honoured. */
const KEY = 'forge.linkOpen'
/** The choice per site: { "stripe.com": "forge" }. */
const SITES = 'forge.linkOpenSites'

const isWhere = (v: unknown): v is LinkWhere => v === 'forge' || v === 'external'

function sites(store: Pick<Storage, 'getItem'>): Record<string, LinkWhere> {
  try {
    const v = JSON.parse(store.getItem(SITES) ?? '{}') as unknown
    return v && typeof v === 'object' ? (v as Record<string, LinkWhere>) : {}
  } catch {
    return {}
  }
}

/** The remembered choice for this link's site, or null to ask. */
export function rememberedLinkChoice(
  url: string,
  store: Pick<Storage, 'getItem'> = localStorage
): LinkWhere | null {
  try {
    const site = sites(store)[linkHost(url)]
    if (isWhere(site)) return site
    const all = store.getItem(KEY)
    return isWhere(all) ? all : null
  } catch {
    return null
  }
}

/** Remembers a choice for a link's site, or forgets every choice (null: ask each time again). */
export function rememberLinkChoice(
  where: LinkWhere | null,
  url: string | null = null,
  store: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = localStorage
): void {
  try {
    if (!where) {
      store.removeItem(KEY)
      store.removeItem(SITES)
    } else if (url)
      store.setItem(SITES, JSON.stringify({ ...sites(store), [linkHost(url)]: where }))
  } catch {
    // Storage off: Forge just asks each time.
  }
}

/** A link's site, for the dialog ("stripe.com"). */
export function linkHost(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}
