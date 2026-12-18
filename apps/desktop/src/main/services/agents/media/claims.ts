// With chats running side by side, each reply watches the whole project folder. A file
// shows only in the first reply that finds it: scans run after each step, so that is
// almost always the reply whose step just made it.

const claims = new Map<string, { watchers: number; seen: Map<string, number> }>()

/** Joins the project's shared claims while a reply watches it. */
export function joinClaims(projectDir: string): {
  claim: (path: string, mtimeMs: number) => boolean
  leave: () => void
} {
  const shared = claims.get(projectDir) ?? { watchers: 0, seen: new Map<string, number>() }
  shared.watchers++
  claims.set(projectDir, shared)
  let left = false
  return {
    /** True when no other reply showed this version of the file yet (it is now this one's). */
    claim: (path, mtimeMs) => {
      if (shared.seen.get(path) === mtimeMs) return false
      shared.seen.set(path, mtimeMs)
      return true
    },
    leave: () => {
      if (left) return
      left = true
      if (--shared.watchers === 0) claims.delete(projectDir)
    }
  }
}
