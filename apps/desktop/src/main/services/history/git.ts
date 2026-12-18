import type { Version, VersionFile } from '@shared/models'
import { emit } from '../../lib/events'
import { getUserEnv, which } from '../agents/shell-env'
import { describeFile } from '../agents/claude/parse'
import { safeGit } from './safe-git'

// Every agent turn is saved as a git commit. History reads them back as
// "versions". Restoring never rewrites history: it adds a new commit whose
// files match the old version, so a restore can itself be undone.
//
// A project can be one folder of a bigger repo (e.g. apps/website in a monorepo).
// Every command is limited to the project's folder ("-- ." and --relative), so
// versions never include, list or restore files outside it.

const AUTHOR = ['-c', 'user.name=Forge', '-c', 'user.email=forge@localhost']
const FIELD = '\x1f'
const RECORD = '\x1e'
const HASH = /^[0-9a-f]{7,40}$/
const MAX_DIFF_BYTES = 512 * 1024

async function git(dir: string, args: string[]): Promise<string> {
  const env = await getUserEnv()
  const bin = await which('git', env)
  if (!bin) throw new Error('Versions need git, which is not installed on this Mac.')
  const res = await safeGit(bin, dir, args, { env, timeoutMs: 30_000 })
  if (res.code !== 0) throw new Error(res.stderr.trim().split('\n').pop() || 'git failed')
  return res.stdout
}

/**
 * Whether a merge is waiting to be finished (the AI is combining changes from GitHub).
 * Versions aren't saved then: git refuses a partial commit mid-merge, and staging files
 * would race the commit that finishes the merge.
 */
export async function mergeInProgress(dir: string): Promise<boolean> {
  try {
    await git(dir, ['rev-parse', '-q', '--verify', 'MERGE_HEAD'])
    return true
  } catch {
    return false
  }
}

/** Saves everything that changed as a new version. Does nothing when nothing changed. */
export async function saveVersion(
  dir: string,
  projectId: string,
  title: string,
  summary?: string | null,
  notify = true
): Promise<boolean> {
  return !!(await saveVersionFiles(dir, projectId, title, summary, notify))?.length
}

/**
 * Like saveVersion, but returns the files the new version changed (relative to the
 * project): [] when nothing changed, null when it couldn't be saved (no git, for example).
 */
export async function saveVersionFiles(
  dir: string,
  projectId: string,
  title: string,
  summary?: string | null,
  notify = true
): Promise<string[] | null> {
  try {
    if (await mergeInProgress(dir)) return []
    await git(dir, ['add', '-A', '--', '.'])
    const files = (
      await git(dir, ['diff', '--cached', '--relative', '--name-only', '--no-renames', '--', '.'])
    )
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean)
    if (!files.length) return []
    const subject = title.replace(/\s+/g, ' ').trim().slice(0, 100) || 'Changes'
    const body = summary?.trim() ? ['-m', summary.trim().slice(0, 4000)] : []
    // "-- ." commits only this folder, even if other files in the repo are staged.
    await git(dir, [...AUTHOR, 'commit', '--no-verify', '-q', '-m', subject, ...body, '--', '.'])
    if (notify) emit('history:changed', { projectId })
    return files
  } catch {
    return null
  }
}

/** Files changed since the last saved version, without saving one ("Save versions" off). */
export async function unsavedFiles(dir: string): Promise<string[] | null> {
  try {
    const tracked = await git(dir, [
      'diff',
      'HEAD',
      '--relative',
      '--name-only',
      '--no-renames',
      '--',
      '.'
    ])
    const fresh = await git(dir, ['ls-files', '--others', '--exclude-standard', '--', '.'])
    return [
      ...new Set(
        `${tracked}\n${fresh}`
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean)
      )
    ]
  } catch {
    return null
  }
}

/**
 * The versions in `git log` output, newest first. `total` is how many versions the project
 * has in all: the log may hold only the newest of them, and numbers count from the first.
 */
export function parseLog(out: string, total?: number): Version[] {
  const records = out
    .split(RECORD)
    .map((r) => r.trim())
    .filter(Boolean)
  const count = Math.max(total ?? 0, records.length)
  return records.map((r, i) => {
    const [hash, subject, body, date] = r.split(FIELD)
    return {
      hash,
      number: count - i,
      title: subject,
      summary: body?.trim() || null,
      date,
      current: i === 0
    }
  })
}

export async function listVersions(dir: string): Promise<Version[]> {
  const fmt = ['%H', '%s', '%b', '%aI'].join(FIELD) + RECORD
  try {
    // Only the newest 500 are listed, but they keep their real numbers: a project with
    // more than 500 versions would otherwise always call its newest one 500, and the
    // History badge (newest number minus the last one seen) would never move.
    const [log, total] = await Promise.all([
      git(dir, ['log', `--format=${fmt}`, '-n', '500', '--', '.']),
      git(dir, ['rev-list', '--count', 'HEAD', '--', '.'])
    ])
    return parseLog(log, Number(total.trim()) || undefined)
  } catch {
    return [] // no commits yet, or not a git project
  }
}

export function parseNumstat(numstat: string, nameStatus: string): VersionFile[] {
  const status = new Map<string, VersionFile['status']>()
  for (const line of nameStatus.split('\n')) {
    const [code, ...rest] = line.split('\t')
    if (!code || !rest.length) continue
    const path = rest[rest.length - 1]
    status.set(path, code.startsWith('A') ? 'added' : code.startsWith('D') ? 'removed' : 'changed')
  }
  return numstat
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [a, r, ...p] = line.split('\t')
      const path = p.join('\t').replace(/^.*\{.* => (.*)\}.*$/, '$1')
      return {
        path,
        label: describeFile(path),
        status: status.get(path) ?? 'changed',
        added: Number(a) || 0,
        removed: Number(r) || 0
      }
    })
}

export async function versionFiles(dir: string, hash: string): Promise<VersionFile[]> {
  if (!HASH.test(hash)) throw new Error('Unknown version.')
  // --root makes the very first version list its files too.
  const [numstat, names] = await Promise.all([
    git(dir, ['show', '--root', '--relative', '--numstat', '--format=', hash]),
    git(dir, ['show', '--root', '--relative', '--name-status', '--format=', hash])
  ])
  return parseNumstat(numstat, names)
}

export async function versionDiff(dir: string, hash: string, path: string): Promise<string> {
  if (!HASH.test(hash)) throw new Error('Unknown version.')
  const out = await git(dir, [
    'show',
    '--root',
    '--relative',
    '--format=',
    '--no-color',
    hash,
    '--',
    path
  ])
  return out.length > MAX_DIFF_BYTES ? out.slice(0, MAX_DIFF_BYTES) + '\n… (cut short)' : out
}

/** Makes the files match an old version, as a new version on top. */
export async function restoreVersion(
  dir: string,
  projectId: string,
  hash: string
): Promise<Version> {
  if (!HASH.test(hash)) throw new Error('Unknown version.')
  const versions = await listVersions(dir)
  const target = versions.find((v) => v.hash.startsWith(hash))
  if (!target) throw new Error('That version no longer exists.')
  if (target.current) return target

  // Keep any unsaved edits (for example from the Code tab) as their own version first.
  await saveVersion(dir, projectId, 'Changes before restoring', null, false)
  await git(dir, ['restore', `--source=${target.hash}`, '--staged', '--worktree', '--', '.'])
  await saveVersion(
    dir,
    projectId,
    `Restored version ${target.number}`,
    `Went back to: ${target.title}`
  )
  return (await listVersions(dir))[0]
}
