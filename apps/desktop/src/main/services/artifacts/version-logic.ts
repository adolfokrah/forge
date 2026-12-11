// Pure rules for frame versions (history.ts does the reading and writing).

/**
 * Whether a frame's new content is a new version: not when it matches one already kept, so
 * stepping back and forth through versions never makes more of them.
 */
export function isNewVersion(saved: string[], html: string): boolean {
  return !saved.includes(html)
}

/** The saved version a frame shows now (its time), or null when it shows none of them. */
export function currentVersion(saved: { at: number; html: string }[], html: string): number | null {
  // Newest first, so a content saved twice counts as its latest time.
  const match = [...saved].sort((a, b) => b.at - a.at).find((v) => v.html === html)
  return match?.at ?? null
}
