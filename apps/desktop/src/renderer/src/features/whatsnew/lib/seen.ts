import { releaseFor, type Release } from './releases'

/** Where the last version whose notes the person saw is kept. */
export const WHATSNEW_SEEN = 'forge.whatsnew-seen'

export function lastSeenVersion(): string | null {
  try {
    return localStorage.getItem(WHATSNEW_SEEN)
  } catch {
    return null
  }
}

export function rememberSeen(version: string): void {
  try {
    localStorage.setItem(WHATSNEW_SEEN, version)
  } catch {
    // storage unavailable: the notes show again at the next launch
  }
}

/**
 * Whether to open the notes at launch: this version has some, the person hasn't seen them, and
 * they've used Forge before (a first install gets the welcome tour instead, not a list of changes).
 */
export function shouldShowWhatsNew(
  version: string,
  seen: string | null,
  usedBefore: boolean,
  releases?: Release[]
): boolean {
  if (!usedBefore) return false
  if (seen === version) return false
  return releaseFor(version, releases) !== undefined
}
