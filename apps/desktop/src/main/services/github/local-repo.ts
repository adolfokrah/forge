import { emit } from '../../lib/events'
import { git, gitRun, parseGitHubRemote } from './git-remote'

// Small questions about the project's own git copy, asked before talking to GitHub.

/** The GitHub repository (owner/name) the project uploads to, if any. */
export async function remote(dir: string): Promise<string | null> {
  const res = await gitRun(dir, ['config', '--get', 'remote.origin.url'])
  return res.code === 0 ? parseGitHubRemote(res.stdout) : null
}

/** The branch the project is on. */
export async function branch(dir: string): Promise<string> {
  return (await git(dir, ['rev-parse', '--abbrev-ref', 'HEAD'])).trim()
}

/** How many versions in `range` touched the project's folder. */
export async function count(dir: string, range: string): Promise<number> {
  const res = await gitRun(dir, ['rev-list', '--count', range, '--', '.'])
  return res.code === 0 ? Number(res.stdout.trim()) || 0 : 0
}

/** True when this Mac's files are exactly what GitHub has (e.g. after a squashed review). */
export async function sameContent(dir: string, ref: string): Promise<boolean> {
  return (await gitRun(dir, ['diff', '--quiet', ref, 'HEAD'])).code === 0
}

/** Tells the window the project's GitHub state changed. */
export function changed(projectId: string): void {
  emit('github:project-changed', { projectId })
}
