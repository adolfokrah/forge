import type { ChangeBase, FileChange, ProjectChanges } from '@shared/models'
import { getUserEnv, which } from '../agents/shell-env'
import { insideProject } from '../files/files'
import { safeGit } from './safe-git'

// What changed in a project's files, for the Code tab's change markers. Forge saves a
// version after every AI reply, so "the version before the latest reply" is usually the
// one before HEAD; once the person's own edits aren't saved yet, it's HEAD itself.

/** Files above this size get no markers (the editor shows them without a comparison). */
const MAX_BASE_BYTES = 1024 * 1024
const COMMIT = /^[0-9a-f]{40}$/

async function git(dir: string, args: string[]): Promise<{ ok: boolean; out: string }> {
  const env = await getUserEnv()
  const bin = await which('git', env)
  if (!bin) return { ok: false, out: '' }
  const res = await safeGit(bin, dir, args, { env, timeoutMs: 20_000 })
  return { ok: res.code === 0, out: res.stdout }
}

/** Which version to compare with, from what the repository looks like. Exported for tests. */
export function pickBase(
  choice: ChangeBase,
  repo: { head: string | null; parent: string | null; clean: boolean }
): string | null {
  if (!repo.head) return null
  if (choice === 'saved') return repo.head
  return repo.clean ? repo.parent : repo.head
}

/** Parses `git diff --name-status` plus untracked files. Exported for tests. */
export function parseChanges(nameStatus: string, untracked: string): FileChange[] {
  const out = new Map<string, FileChange['status']>()
  for (const line of nameStatus.split('\n')) {
    const [code, path] = line.split('\t')
    if (!code || !path) continue
    out.set(path, code.startsWith('A') ? 'added' : code.startsWith('D') ? 'deleted' : 'modified')
  }
  for (const path of untracked.split('\n').map((p) => p.trim()))
    if (path && !out.has(path)) out.set(path, 'added')
  return [...out].map(([path, status]) => ({ path, status }))
}

export async function projectChanges(dir: string, choice: ChangeBase): Promise<ProjectChanges> {
  const head = await git(dir, ['rev-parse', '--verify', '-q', 'HEAD'])
  if (!head.ok) return { base: null, files: [] } // not a git project, or no versions yet
  const parent = await git(dir, ['rev-parse', '--verify', '-q', 'HEAD~1'])
  const status = await git(dir, ['status', '--porcelain', '--', '.'])
  const base = pickBase(choice, {
    head: head.out.trim(),
    parent: parent.ok ? parent.out.trim() : null,
    clean: status.ok && !status.out.trim()
  })
  if (!base) return { base: null, files: [] }
  const [diff, untracked] = await Promise.all([
    git(dir, ['diff', '--name-status', '--relative', '--no-renames', base, '--', '.']),
    git(dir, ['ls-files', '--others', '--exclude-standard', '--', '.'])
  ])
  return { base, files: parseChanges(diff.out, untracked.out) }
}

/**
 * A file as it was in the base version: its text, or null when it didn't exist there,
 * is too big or isn't text.
 */
export async function baseFile(dir: string, base: string, path: string): Promise<string | null> {
  if (!COMMIT.test(base)) throw new Error('Unknown version.')
  await insideProject(dir, path)
  const res = await git(dir, ['show', `${base}:./${path}`])
  if (!res.ok || res.out.length > MAX_BASE_BYTES || res.out.includes('\0')) return null
  return res.out
}
