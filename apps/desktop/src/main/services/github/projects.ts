import { readFile } from 'fs/promises'
import { join } from 'path'
import type {
  GitHubOwner,
  GitHubRepo,
  GitHubSync,
  ReviewRequest,
  SyncResult,
  UploadMode
} from '@shared/models'
import { getDb } from '../../lib/db'
import { emit } from '../../lib/events'
import { saveVersion } from '../history/git'
import { api, getAccount, GitHubError, INSTALL_URL, requireToken } from './auth'
import { friendlyGitError, git, gitRun, parseGitHubRemote } from './git-remote'
import { autoBackupKey } from '../settings/app-settings'

// Save to GitHub, sync, automatic backup, open from GitHub and "send for review"
// (pull requests), for one project folder.

/* ---------- what Forge can reach ---------- */

interface ApiRepo {
  full_name: string
  name: string
  owner: { login: string }
  private: boolean
  html_url: string
  description: string | null
  updated_at: string
  default_branch: string
}

const toRepo = (r: ApiRepo): GitHubRepo => ({
  fullName: r.full_name,
  name: r.name,
  owner: r.owner.login,
  private: r.private,
  url: r.html_url,
  description: r.description,
  updatedAt: r.updated_at
})

/** Repositories this person has allowed Forge Desktop to use. */
export async function listRepos(): Promise<GitHubRepo[]> {
  const inst = await api<{ installations: { id: number }[] }>('/user/installations?per_page=100')
  const lists = await Promise.all(
    inst.installations.map((i) =>
      api<{ repositories: ApiRepo[] }>(`/user/installations/${i.id}/repositories?per_page=100`)
    )
  )
  const seen = new Map<string, GitHubRepo>()
  for (const l of lists) for (const r of l.repositories) seen.set(r.full_name, toRepo(r))
  return [...seen.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

/** The person, plus organizations where Forge Desktop is installed. */
export async function listOwners(): Promise<GitHubOwner[]> {
  const me = await getAccount()
  if (!me) throw new Error('Connect GitHub first.')
  const inst = await api<{ installations: { account: { login: string; type: string } }[] }>(
    '/user/installations?per_page=100'
  )
  const orgs = inst.installations
    .filter((i) => i.account.type === 'Organization')
    .map((i): GitHubOwner => ({ login: i.account.login, kind: 'org' }))
  return [{ login: me.login, kind: 'user' }, ...orgs]
}

export async function isInstalled(): Promise<boolean> {
  const inst = await api<{ total_count: number }>('/user/installations?per_page=1')
  return inst.total_count > 0
}

/* ---------- never upload secrets ---------- */

const SECRET_FILE = /(^|\/)(\.env(\..*)?|.*\.pem|id_rsa|id_ed25519|.*\.p12|.*\.key)$/i
const SECRET_TEXT = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bsk_live_[0-9a-zA-Z]{16,}/,
  /\bgh[pousr]_[0-9A-Za-z]{30,}/,
  /\bgithub_pat_[0-9A-Za-z_]{40,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bxox[baprs]-[0-9A-Za-z-]{10,}/
]

/** Files about to go to GitHub that look like secrets. Exported for tests. */
export async function findSecrets(dir: string, files: string[]): Promise<string[]> {
  const bad: string[] = []
  for (const f of files) {
    if (SECRET_FILE.test(f) && !/\.env\.example$/i.test(f)) {
      bad.push(f)
      continue
    }
    const text = await readFile(join(dir, f), 'utf-8').catch(() => '')
    if (text.length < 2_000_000 && SECRET_TEXT.some((re) => re.test(text))) bad.push(f)
  }
  return bad
}

async function guardSecrets(dir: string, range: string | null): Promise<void> {
  const out = range
    ? await git(dir, ['diff', '--relative', '--name-only', '--diff-filter=AM', range])
    : await git(dir, ['ls-files'])
  const bad = await findSecrets(dir, out.split('\n').filter(Boolean))
  if (bad.length)
    throw new Error(
      `Forge stopped the upload: ${bad.slice(0, 3).join(', ')} looks like it contains a password or key. Move it into Settings, Secrets & keys, then try again.`
    )
}

/* ---------- status ---------- */

async function remote(dir: string): Promise<string | null> {
  const res = await gitRun(dir, ['config', '--get', 'remote.origin.url'])
  return res.code === 0 ? parseGitHubRemote(res.stdout) : null
}

async function branch(dir: string): Promise<string> {
  return (await git(dir, ['rev-parse', '--abbrev-ref', 'HEAD'])).trim()
}

const autoKey = autoBackupKey

export function getAutoBackup(projectId: string): boolean {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(autoKey(projectId)) as
    { value: string } | undefined
  return row?.value === '1'
}

export function setAutoBackup(projectId: string, on: boolean): void {
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(autoKey(projectId), on ? '1' : '0')
}

const modeKey = (projectId: string): string => `github:mode:${projectId}`

/** How uploads reach GitHub: straight to the main branch, or as a review (pull request). */
export function getMode(projectId: string): UploadMode {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(modeKey(projectId)) as
    { value: string } | undefined
  return row?.value === 'review' ? 'review' : 'direct'
}

export function setMode(projectId: string, mode: UploadMode): void {
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(modeKey(projectId), mode)
}

/**
 * Whether GitHub only accepts changes to this branch through a pull request
 * (a ruleset or branch protection). Rules are readable with the app's
 * metadata permission; classic protection details need admin, so a protected
 * branch without visible rules is also treated as review-only.
 */
export async function requiresReview(fullName: string, b: string): Promise<boolean> {
  try {
    const rules = await api<{ type: string }[] | null>(
      `/repos/${fullName}/rules/branches/${encodeURIComponent(b)}`
    )
    if (rules?.some((r) => r.type === 'pull_request')) return true
    const info = await api<{ protected?: boolean } | null>(
      `/repos/${fullName}/branches/${encodeURIComponent(b)}`
    )
    return !!info?.protected
  } catch {
    return false
  }
}

/** The open review Forge is adding to, if any. */
async function openReview(fullName: string): Promise<ReviewRequest | null> {
  try {
    const prs = await listOpenReviews(fullName)
    return prs[0] ?? null
  } catch {
    return null
  }
}

async function count(dir: string, range: string): Promise<number> {
  const res = await gitRun(dir, ['rev-list', '--count', range, '--', '.'])
  return res.code === 0 ? Number(res.stdout.trim()) || 0 : 0
}

/** True when this Mac's files are exactly what GitHub has (e.g. after a squashed review). */
async function sameContent(dir: string, ref: string): Promise<boolean> {
  return (await gitRun(dir, ['diff', '--quiet', ref, 'HEAD'])).code === 0
}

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

function changed(projectId: string): void {
  emit('github:project-changed', { projectId })
}

/* ---------- save to GitHub (first time) ---------- */

export async function publish(
  projectId: string,
  dir: string,
  opts: { owner: string; name: string; private: boolean }
): Promise<GitHubSync> {
  if (await remote(dir)) throw new Error('This project is already on GitHub.')
  const token = requireToken()
  await saveVersion(dir, projectId, 'Changes before saving to GitHub', null, false)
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

/* ---------- sync ---------- */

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

/* ---------- open from GitHub ---------- */

export async function cloneRepo(fullName: string, into: string): Promise<void> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(fullName)) throw new Error('Unknown repository.')
  const token = requireToken()
  const parent = join(into, '..')
  await git(parent, ['clone', `https://github.com/${fullName}.git`, into], {
    token,
    timeoutMs: 600_000
  })
}

/* ---------- send for review (pull requests) ---------- */

const slug = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'changes'

interface ApiPull {
  number: number
  title: string
  html_url: string
  state: string
  merged_at: string | null
  updated_at: string
  head: { ref: string }
}

const toReview = (p: ApiPull): ReviewRequest => ({
  number: p.number,
  title: p.title,
  url: p.html_url,
  branch: p.head.ref,
  state: p.merged_at ? 'merged' : p.state === 'open' ? 'open' : 'closed',
  updatedAt: p.updated_at
})

async function listOpenReviews(fullName: string): Promise<ReviewRequest[]> {
  const prs = await api<ApiPull[] | null>(`/repos/${fullName}/pulls?state=open&per_page=30`)
  return (prs ?? []).filter((p) => p.head.ref.startsWith('forge/')).map(toReview)
}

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
  await saveVersion(dir, projectId, 'Changes before sending for review', null, false)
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

export async function listReviews(dir: string): Promise<ReviewRequest[]> {
  const fullName = await remote(dir)
  if (!fullName) return []
  const prs = await api<ApiPull[]>(`/repos/${fullName}/pulls?state=all&per_page=30`)
  return prs.filter((p) => p.head.ref.startsWith('forge/')).map(toReview)
}
