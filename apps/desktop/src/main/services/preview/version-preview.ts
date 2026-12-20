import { mkdir, rm, symlink, access } from 'fs/promises'
import { join } from 'path'
import type { PreviewStatus } from '@shared/models'
import { getUserEnv, which } from '../agents/shell-env'
import { forgeHome } from '../projects/paths'
import { safeGit } from '../history/safe-git'
import { startPreview, stopPreview } from './dev-server'
import { runFingerprint } from '../projects/setup'

// "Preview this version": a temporary git worktree of an old version, served by
// its own dev server. Nothing in the real project changes; closing removes both.

const HASH = /^[0-9a-f]{7,40}$/
const previewsRoot = (): string => join(forgeHome(), '.previews')

/** Preview servers are keyed per version so they never clash with the main one. */
export const versionKey = (projectId: string, hash: string): string =>
  `${projectId}@${hash.slice(0, 12)}`

async function git(dir: string, args: string[]): Promise<void> {
  const env = await getUserEnv()
  const bin = await which('git', env)
  if (!bin) throw new Error('Versions need git, which is not installed on this Mac.')
  const res = await safeGit(bin, dir, args, { env, timeoutMs: 60_000 })
  if (res.code !== 0) throw new Error(res.stderr.trim().split('\n').pop() || 'git failed')
}

/**
 * `approved` is the project's approved run fingerprint: an old version only runs when
 * its scripts (with the project's start file) are exactly what the person allowed.
 */
export async function startVersionPreview(
  projectId: string,
  projectDir: string,
  hash: string,
  approved: string
): Promise<PreviewStatus> {
  if (!HASH.test(hash)) throw new Error('Unknown version.')
  const dir = join(previewsRoot(), projectId, hash.slice(0, 12))
  const exists = await access(join(dir, 'package.json')).then(
    () => true,
    () => false
  )
  if (!exists) {
    await mkdir(join(previewsRoot(), projectId), { recursive: true })
    await git(projectDir, ['worktree', 'prune'])
    await git(projectDir, ['worktree', 'add', '--detach', '--force', dir, hash])
    // Reuse the project's installed packages instead of installing again.
    await symlink(join(projectDir, 'node_modules'), join(dir, 'node_modules'), 'dir').catch(
      () => null
    )
  }
  if ((await runFingerprint(dir, projectDir)) !== approved) {
    await stopVersionPreview(projectId, projectDir, hash)
    throw new Error('This version starts differently. Preview it after approving how it starts.')
  }
  return startPreview(versionKey(projectId, hash), dir, projectDir, { owner: projectId })
}

export async function stopVersionPreview(
  projectId: string,
  projectDir: string,
  hash: string
): Promise<void> {
  if (!HASH.test(hash)) return
  stopPreview(versionKey(projectId, hash))
  const dir = join(previewsRoot(), projectId, hash.slice(0, 12))
  await git(projectDir, ['worktree', 'remove', '--force', dir]).catch(() => null)
  await rm(dir, { recursive: true, force: true })
}

/** Leftovers from a previous run (for example after a crash). */
export async function cleanupVersionPreviews(): Promise<void> {
  await rm(previewsRoot(), { recursive: true, force: true }).catch(() => null)
}
