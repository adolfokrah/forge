import type { ReviewRequest } from '@shared/models'
import { saveVersion } from '../history/git'
import { api, requireToken } from './auth'
import { git } from './git-remote'
import { branch, changed, remote } from './local-repo'
import { slug, toReview, type ApiPull } from './review-logic'
import { guardSecrets } from './secrets'
import { syncStatus } from './status'

// Send for review (pull requests).

/** Adds this Mac's newer versions to an open review (its pull request updates itself). */
export async function addToReview(
  projectId: string,
  dir: string,
  review: { branch: string }
): Promise<void> {
  const token = requireToken()
  await guardSecrets(dir, `origin/${review.branch}..HEAD`)
  await git(dir, ['push', '--no-verify', 'origin', `HEAD:refs/heads/${review.branch}`], { token })
  changed(projectId)
}

/**
 * Uploads this Mac's newer versions for review: into the open review if there
 * is one, otherwise to a new branch with a new pull request, so a teammate can
 * check them before they reach the main branch.
 */
export async function sendForReview(
  projectId: string,
  dir: string,
  opts: { title: string; note: string }
): Promise<ReviewRequest> {
  const token = requireToken()
  const fullName = await remote(dir)
  if (!fullName) throw new Error('Save this project to GitHub first.')
  // Announced, so History's badge counts it straight away.
  await saveVersion(dir, projectId, 'Changes before sending for review')
  const base = await branch(dir)
  await git(dir, ['fetch', 'origin'], { token })
  const status = await syncStatus(projectId, dir, false)
  if (!status.connected) throw new Error('Save this project to GitHub first.')
  if (status.review) {
    if (!status.review.pending) return status.review
    await addToReview(projectId, dir, status.review)
    return status.review
  }
  if (status.ahead === 0) throw new Error('There are no new changes to send. Make a change first.')
  await guardSecrets(dir, `origin/${base}..HEAD`)

  const head = `forge/${slug(opts.title)}-${Date.now().toString(36)}`
  await git(dir, ['push', '--no-verify', 'origin', `HEAD:refs/heads/${head}`], { token })
  const pr = await api<ApiPull>(`/repos/${fullName}/pulls`, {
    method: 'POST',
    body: JSON.stringify({
      title: opts.title,
      head,
      base,
      body: `${opts.note}\n\n_Sent from Forge._`.trim()
    })
  })
  changed(projectId)
  return toReview(pr)
}

/** The project's reviews on GitHub, open and closed. */
export async function listReviews(dir: string): Promise<ReviewRequest[]> {
  const fullName = await remote(dir)
  if (!fullName) return []
  const prs = await api<ApiPull[]>(`/repos/${fullName}/pulls?state=all&per_page=30`)
  return prs.filter((p) => p.head.ref.startsWith('forge/')).map(toReview)
}
