import type { GitHubSync } from '@shared/models'
import { requireToken } from './auth'
import { gitRun } from './git-remote'
import { branch, count, remote, sameContent } from './local-repo'
import { openReview, requiresReview } from './review-api'
import { getAutoBackup, getMode } from './upload-settings'

/** How this project stands against GitHub: versions to upload or download, and the open review. */
export async function syncStatus(
  projectId: string,
  dir: string,
  fetchFirst = true
): Promise<GitHubSync> {
  const fullName = await remote(dir)
  if (!fullName) return { connected: false }
  if (fetchFirst) await gitRun(dir, ['fetch', '--quiet', 'origin'], { token: requireToken() })
  const b = await branch(dir)
  const behind = await count(dir, `HEAD..origin/${b}`)
  let ahead = await count(dir, `origin/${b}..HEAD`)
  if (ahead && !behind && (await sameContent(dir, `origin/${b}`))) ahead = 0

  const [protectedBranch, review] = await Promise.all([
    requiresReview(fullName, b),
    openReview(fullName)
  ])
  // Versions not yet in the open review.
  const pending = review ? await count(dir, `origin/${review.branch}..HEAD`) : 0
  return {
    connected: true,
    fullName,
    url: `https://github.com/${fullName}`,
    branch: b,
    ahead,
    behind,
    autoBackup: getAutoBackup(projectId),
    mode: protectedBranch ? 'review' : (getMode(projectId) ?? 'direct'),
    modeChosen: protectedBranch || getMode(projectId) !== null,
    requiresReview: protectedBranch,
    review: review ? { ...review, pending } : null
  }
}
