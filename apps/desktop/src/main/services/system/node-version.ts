// Which Node.js versions Forge's previews can run on, and which release to install.

/** Vite 8 needs Node 20.19+ or 22.12+. */
export const MIN_NODE = [20, 19] as const

/** True when this Node.js version can run Vite 8. */
export function nodeIsNewEnough(version: string): boolean {
  const [major, minor] = version.replace(/^v/, '').split('.').map(Number)
  if (major > 22) return true
  if (major === 22) return minor >= 12
  return major > MIN_NODE[0] || (major === MIN_NODE[0] && minor >= MIN_NODE[1])
}

/** A Node.js release as nodejs.org lists it. */
export interface NodeRelease {
  version: string
  lts: string | false
}

/** The first LTS release in the list that is new enough for Forge. */
export function pickLts(releases: NodeRelease[]): NodeRelease | null {
  return releases.find((r) => r.lts && nodeIsNewEnough(r.version)) ?? null
}
