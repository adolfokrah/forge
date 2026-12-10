import { CACHES, READ, blockedFor } from '../sandbox-paths'

// What commands Codex runs may read and write ("Always ask" and "Auto"), as Codex
// permission profiles. Codex's own sandbox (workspace-write) lets commands read the
// whole disk; these use Forge's lists (sandbox-paths.ts) instead.

export const BUILD_PROFILE = 'forge'
export const PLAN_PROFILE = 'forge-plan'

type Access = 'read' | 'write' | 'deny'

function filesystem(write: boolean, blocked: string[]): Record<string, unknown> {
  const fs: Record<string, unknown> = { ':root': 'read' }
  for (const p of blocked) fs[p] = 'deny'
  for (const p of READ) fs[p] = 'read'
  for (const p of CACHES) fs[p] = write ? 'write' : 'read'
  fs[':tmpdir'] = write ? 'write' : 'read'
  fs[':slash_tmp'] = write ? 'write' : 'read'
  const project: Record<string, Access> = { '.': write ? 'write' : 'read' }
  // As in Codex's own workspace profile: the repository and agent settings stay read-only.
  for (const p of ['.git', '.codex', '.agents']) project[p] = 'read'
  fs[':workspace_roots'] = project
  return fs
}

/**
 * Codex config for the two profiles: building (project writable, online for installs)
 * and planning (nothing writable, offline). "Always ask" still asks before anything
 * outside these.
 */
export function permissionProfiles(
  selected: typeof BUILD_PROFILE | typeof PLAN_PROFILE,
  cwd: string,
  otherProjects: string[]
): Record<string, unknown> {
  const blocked = blockedFor(cwd, otherProjects)
  return {
    default_permissions: selected,
    permissions: {
      [BUILD_PROFILE]: {
        description: 'Forge: write the project, read tools, no keys or personal files',
        filesystem: filesystem(true, blocked),
        network: { enabled: true }
      },
      [PLAN_PROFILE]: {
        description: 'Forge plan: read-only, no keys or personal files',
        filesystem: filesystem(false, blocked),
        network: { enabled: false }
      }
    }
  }
}
