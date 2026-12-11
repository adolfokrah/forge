// Where web links open (Forge's browser or the person's own), when they asked Forge to
// remember. Kept in this window's storage; nothing else depends on it.

export type LinkWhere = 'forge' | 'external'
const KEY = 'forge.linkOpen'

/** The remembered choice, or null to ask each time. */
export function rememberedLinkChoice(
  store: Pick<Storage, 'getItem'> = localStorage
): LinkWhere | null {
  try {
    const v = store.getItem(KEY)
    return v === 'forge' || v === 'external' ? v : null
  } catch {
    return null
  }
}

/** Remembers a choice, or forgets it (null: ask each time again). */
export function rememberLinkChoice(
  where: LinkWhere | null,
  store: Pick<Storage, 'setItem' | 'removeItem'> = localStorage
): void {
  try {
    if (where) store.setItem(KEY, where)
    else store.removeItem(KEY)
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
