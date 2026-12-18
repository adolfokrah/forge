import type { SyncResult } from '@shared/models'
import { emit } from '../../lib/events'
import { mergeInProgress, saveVersion } from '../history/git'
import { requireToken } from './auth'
import { friendlyGitError, git, gitRun } from './git-remote'
import { branch, changed, remote } from './local-repo'
import { mergePrompt } from './merge-prompt'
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
  // The AI is still combining GitHub's changes: starting or aborting another merge now
  // would throw its work away.
  if (await mergeInProgress(dir))
    throw new Error(
      'Changes from GitHub are still being combined in the chat. Let the AI finish, then sync again.'
    )
  await saveVersion(dir, projectId, 'Changes before syncing', null, false)
  const b = await branch(dir)
  await git(dir, ['fetch', 'origin'], { token })

  const before = await syncStatus(projectId, dir, false)
  let pulled = 0
  if (before.connected && before.behind > 0) {
    const merge = await gitRun(dir, ['merge', '--no-verify', '--no-edit', `origin/${b}`])
    if (merge.code !== 0) {
      // git refused to start (files it would overwrite): nothing to undo.
      if (!(await mergeInProgress(dir))) throw new Error(friendlyGitError(merge.stderr))
      const files = (await git(dir, ['diff', '--relative', '--name-only', '--diff-filter=U']))
        .split('\n')
        .filter(Boolean)
      // Put everything back as it was; the AI does the merge in the chat (aiMergeRequest).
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

/**
 * A clash with GitHub, handed to the AI: Forge fetches (it holds the GitHub key), and the
 * AI merges and commits with git in the chat. Returns the message to send it.
 */
export async function aiMergeRequest(dir: string, files: string[]): Promise<{ prompt: string }> {
  const token = requireToken()
  await git(dir, ['fetch', 'origin'], { token })
  return { prompt: mergePrompt(await branch(dir), files) }
}

/** After the AI's reply: uploads its merge, or says what is still missing. */
export async function finishAiMerge(projectId: string, dir: string): Promise<SyncResult> {
  const unmerged = async (): Promise<string[]> =>
    (await git(dir, ['diff', '--relative', '--name-only', '--diff-filter=U']))
      .split('\n')
      .filter(Boolean)
  if (await mergeInProgress(dir)) return { ok: false, conflict: true, files: await unmerged() }
  const b = await branch(dir)
  // GitHub's side must be part of what's here now, or the upload would be refused.
  const merged = await gitRun(dir, ['merge-base', '--is-ancestor', `origin/${b}`, 'HEAD'])
  if (merged.code !== 0) return { ok: false, conflict: true, files: [] }
  emit('history:changed', { projectId })
  return sync(projectId, dir)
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
