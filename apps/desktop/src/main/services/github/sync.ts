import { readFile } from 'fs/promises'
import { join } from 'path'
import type { SyncResult } from '@shared/models'
import { emit } from '../../lib/events'
import { saveVersion } from '../history/git'
import { requireToken } from './auth'
import { friendlyGitError, git, gitRun } from './git-remote'
import { branch, changed, remote } from './local-repo'
import { addToReview } from './reviews'
import { guardSecrets } from './secrets'
import { syncStatus } from './status'
import { getAutoBackup, setMode } from './upload-settings'

// Sync with GitHub, the ways out of a conflict, and automatic backup.

/** Pulls GitHub's changes, then uploads ours. Stops cleanly on a conflict. */
export async function sync(
  projectId: string,
  dir: string,
  opts: { upload?: boolean } = {}
): Promise<SyncResult> {
  const token = requireToken()
  if (!(await remote(dir))) throw new Error('Save this project to GitHub first.')
  await saveVersion(dir, projectId, 'Changes before syncing', null, false)
  const b = await branch(dir)
  await git(dir, ['fetch', 'origin'], { token })

  const before = await syncStatus(projectId, dir, false)
  let pulled = 0
  if (before.connected && before.behind > 0) {
    const merge = await gitRun(dir, ['merge', '--no-verify', '--no-edit', `origin/${b}`])
    if (merge.code !== 0) {
      const files = (await git(dir, ['diff', '--relative', '--name-only', '--diff-filter=U']))
        .split('\n')
        .filter(Boolean)
      // Put everything back as it was; the person chooses what happens next.
      await gitRun(dir, ['merge', '--abort'])
      return { ok: false, conflict: true, files }
    }
    pulled = before.behind
    emit('history:changed', { projectId })
  }

  const after = await syncStatus(projectId, dir, false)
  let pushed = 0
  if ((opts.upload ?? true) && after.connected && after.ahead > 0) {
    if (after.requiresReview)
      throw new Error(`GitHub only accepts changes to ${b} through a review. Use Send for review.`)
    await guardSecrets(dir, `origin/${b}..HEAD`)
    const push = await gitRun(dir, ['push', '--no-verify', 'origin', b], { token })
    if (push.code !== 0) {
      if (/protected branch|GH006|GH013|pull request/i.test(push.stderr)) {
        setMode(projectId, 'review')
        throw new Error(
          `GitHub only accepts changes to ${b} through a review. Use Send for review.`
        )
      }
      throw new Error(friendlyGitError(push.stderr))
    }
    pushed = after.ahead
  }
  changed(projectId)
  return { ok: true, pushed, pulled }
}

/** "Keep my version" for a conflict: merge, preferring this Mac's side where both changed. */
export async function syncKeepMine(projectId: string, dir: string): Promise<SyncResult> {
  const token = requireToken()
  const b = await branch(dir)
  await git(dir, ['fetch', 'origin'], { token })
  await git(dir, ['merge', '--no-verify', '--no-edit', '-X', 'ours', `origin/${b}`])
  emit('history:changed', { projectId })
  return sync(projectId, dir)
}

/**
 * "Let AI combine both": starts the merge and leaves the conflict markers in the
 * files for the agent. Returns the prompt to send. finishMerge() completes it.
 */
export async function startAiMerge(dir: string): Promise<{ prompt: string; files: string[] }> {
  const token = requireToken()
  const b = await branch(dir)
  await git(dir, ['fetch', 'origin'], { token })
  const merge = await gitRun(dir, ['merge', '--no-verify', '--no-edit', `origin/${b}`])
  const files = (await git(dir, ['diff', '--relative', '--name-only', '--diff-filter=U']))
    .split('\n')
    .filter(Boolean)
  if (merge.code === 0 || !files.length) return { prompt: '', files: [] }
  return {
    files,
    prompt: [
      'Changes made on GitHub conflict with changes made here.',
      `These files contain git conflict markers (<<<<<<<, =======, >>>>>>>): ${files.join(', ')}.`,
      'Combine both sides so nothing either side added is lost, and remove every conflict marker.',
      'Do not run git commands; Forge finishes the merge when you are done.'
    ].join('\n')
  }
}

/** Completes the AI's merge once no conflict markers are left, then syncs. */
export async function finishMerge(projectId: string, dir: string): Promise<SyncResult> {
  const left = (await git(dir, ['diff', '--relative', '--name-only', '--diff-filter=U']))
    .split('\n')
    .filter(Boolean)
  const markers = await Promise.all(
    left.map(async (f) =>
      /^(<{7}|>{7})/m.test(await readFile(join(dir, f), 'utf-8').catch(() => ''))
    )
  )
  if (markers.some(Boolean)) return { ok: false, conflict: true, files: left }
  await git(dir, ['add', '-A', '--', '.'])
  await git(dir, ['commit', '--no-verify', '--no-edit'])
  emit('history:changed', { projectId })
  return sync(projectId, dir)
}

/** Gives up on a merge, putting the files back as they were. */
export async function abortMerge(dir: string): Promise<void> {
  await gitRun(dir, ['merge', '--abort'])
}

/**
 * Automatic backup after a version is saved; quiet, never throws. Straight to
 * the main branch, or into the open review when uploads go through review.
 */
export async function autoBackup(projectId: string, dir: string): Promise<void> {
  if (!getAutoBackup(projectId)) return
  try {
    const status = await syncStatus(projectId, dir)
    if (!status.connected || status.behind > 0) return
    if (status.mode === 'direct' && status.ahead > 0) await sync(projectId, dir)
    else if (status.mode === 'review' && status.review && status.review.pending > 0)
      await addToReview(projectId, dir, status.review)
  } catch {
    // The GitHub button shows what's wrong next time it's checked.
  }
}
