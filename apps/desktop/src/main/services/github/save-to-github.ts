import { join } from 'path'
import type { GitHubSync } from '@shared/models'
import { saveVersion } from '../history/git'
import { api, getAccount, GitHubError, INSTALL_URL, requireToken } from './auth'
import { git, gitRun } from './git-remote'
import { branch, changed, remote } from './local-repo'
import type { ApiRepo } from './repos'
import { guardSecrets } from './secrets'
import { syncStatus } from './status'

// Save to GitHub (first time) and open from GitHub.

/** Creates a GitHub repository for the project and uploads it there. */
export async function publish(
  projectId: string,
  dir: string,
  opts: { owner: string; name: string; private: boolean }
): Promise<GitHubSync> {
  if (await remote(dir)) throw new Error('This project is already on GitHub.')
  const token = requireToken()
  // Announced, so History's badge counts it straight away.
  await saveVersion(dir, projectId, 'Changes before saving to GitHub')
  await guardSecrets(dir, null)

  const me = await getAccount()
  const body = JSON.stringify({ name: opts.name, private: opts.private, auto_init: false })
  let repo: ApiRepo
  try {
    repo =
      opts.owner === me?.login
        ? await api<ApiRepo>('/user/repos', { method: 'POST', body })
        : await api<ApiRepo>(`/orgs/${opts.owner}/repos`, { method: 'POST', body })
  } catch (e) {
    if (e instanceof GitHubError && e.status === 422)
      throw new Error(`${opts.owner}/${opts.name} already exists on GitHub. Pick another name.`, {
        cause: e
      })
    if (e instanceof GitHubError && (e.status === 403 || e.status === 404))
      throw new Error(
        `Forge Desktop isn't allowed to create repositories for ${opts.owner}. Install it there first: ${INSTALL_URL}`,
        { cause: e }
      )
    throw e
  }

  await git(dir, ['remote', 'add', 'origin', `https://github.com/${repo.full_name}.git`])
  const b = await branch(dir)
  const push = await gitRun(dir, ['push', '--no-verify', '-u', 'origin', b], { token })
  if (push.code !== 0) {
    // With "only select repositories" installs, a new repo isn't covered yet.
    if (/403|denied|not found/i.test(push.stderr))
      throw new Error(
        `Created ${repo.full_name}, but Forge Desktop isn't allowed to upload to it yet. Add the repository to the app on GitHub, then press Sync.`
      )
    throw new Error(push.stderr.trim().split('\n').pop() || 'Upload failed.')
  }
  changed(projectId)
  return syncStatus(projectId, dir, false)
}

/** Downloads a GitHub repository into a new project folder. */
export async function cloneRepo(fullName: string, into: string): Promise<void> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(fullName)) throw new Error('Unknown repository.')
  const token = requireToken()
  const parent = join(into, '..')
  await git(parent, ['clone', `https://github.com/${fullName}.git`, into], {
    token,
    timeoutMs: 600_000
  })
}
