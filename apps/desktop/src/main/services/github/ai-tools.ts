import { mergeInProgress, saveVersion } from '../history/git'
import { getProject } from '../projects/store'
import { addToReview, sendForReview } from './reviews'
import { gitRun } from './git-remote'
import { branch, remote } from './local-repo'
import { syncStatus } from './status'
import { sync } from './sync'

// What the AI can do on GitHub (the forge-github skill says when). The AI does the git
// work on this computer itself; these are the steps that need Forge's GitHub key, so the
// key never reaches the AI's commands, and every upload passes Forge's secret check.

const NOT_ON_GITHUB =
  'This project is not on GitHub yet. Tell the person to use Save › Save to GitHub first.'

async function project(projectId: string): Promise<string> {
  const { path } = await getProject(projectId)
  if (!(await remote(path))) {
    // Another service (GitLab, Bitbucket, a company server): the person's own git login
    // reaches it, so the AI uses git there itself.
    const origin = await gitRun(path, ['config', '--get', 'remote.origin.url'])
    if (origin.code === 0 && origin.stdout.trim())
      throw new Error(
        `This project's remote (${origin.stdout.trim()}) is not on GitHub, and these tools only reach GitHub. Use git fetch, pull and push yourself: they use the person's own login for that service.`
      )
    throw new Error(NOT_ON_GITHUB)
  }
  if (await mergeInProgress(path))
    throw new Error(
      'A merge is still open. Settle every file, `git add` them and `git commit --no-edit`, then try again.'
    )
  return path
}

/** A clash with GitHub, as the next steps for the AI. */
function clash(b: string, files: string[]): string {
  return [
    `Changes on GitHub clash with changes here${files.length ? ` in: ${files.join(', ')}` : ''}. Nothing was changed; GitHub's side is fetched as origin/${b}.`,
    `Merge it yourself as the forge-github skill says (git merge --no-edit origin/${b}, settle each file, commit), then call this tool again.`
  ].join('\n')
}

const plural = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : 's'}`

/** Brings in GitHub's changes (a clean merge), or says what clashes. Uploads nothing. */
export async function pullForAi(projectId: string): Promise<string> {
  const dir = await project(projectId)
  const res = await sync(projectId, dir, { upload: false })
  if (!res.ok) return clash(await branch(dir), res.files)
  return res.pulled
    ? `Brought in ${plural(res.pulled, 'change')} from GitHub.`
    : 'Already up to date.'
}

/**
 * Uploads this computer's saved versions: straight to the main branch, or into the open
 * review when uploads go through review. Leftover changes are saved as a version first.
 */
export async function pushForAi(projectId: string): Promise<string> {
  const dir = await project(projectId)
  const status = await syncStatus(projectId, dir)
  if (!status.connected) throw new Error(NOT_ON_GITHUB)
  if (status.mode === 'review') {
    if (!status.review)
      return 'Changes here go through review. Call github_open_review with a title and note instead.'
    await saveVersion(dir, projectId, 'Changes before adding to the review', null, false)
    const after = await syncStatus(projectId, dir)
    if (!after.connected || !after.review?.pending)
      return `Nothing new to add to review #${status.review.number}.`
    await addToReview(projectId, dir, status.review)
    return `Added the new changes to review #${status.review.number}: ${status.review.url}`
  }
  const res = await sync(projectId, dir)
  if (!res.ok) return clash(await branch(dir), res.files)
  const done = [
    res.pulled && `brought in ${plural(res.pulled, 'change')} from GitHub`,
    res.pushed && `uploaded ${plural(res.pushed, 'version')}`
  ].filter(Boolean)
  return done.length ? `Done: ${done.join(', ')}.` : 'Already up to date: nothing to upload.'
}

/** Opens a review (pull request) with the AI's title and note, or adds to the open one. */
export async function openReviewForAi(
  projectId: string,
  opts: { title: string; note: string }
): Promise<string> {
  const dir = await project(projectId)
  if (!opts.title.trim()) throw new Error('Give the review a short title.')
  const review = await sendForReview(projectId, dir, {
    title: opts.title.trim().slice(0, 120),
    note: opts.note.trim()
  })
  return `Review #${review.number} is open: ${review.url}`
}
