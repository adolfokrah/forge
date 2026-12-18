import { readFile } from 'fs/promises'
import { join } from 'path'
import { gitRun } from './git-remote'
import { SECRET_UPLOAD_BLOCKED } from '@shared/constants'
import { SECRET_PATTERNS } from '../../lib/secret-patterns'
import { secretValues } from '../hosting/secrets'

// Never upload secrets. A push sends every commit, not just the files as they are now:
// a key written into a file and later moved to .env.local is still in an earlier
// version. So the check reads what the pushed commits add, file names and contents.

const SECRET_FILE = /(^|\/)(\.env(\..*)?|.*\.pem|id_rsa|id_ed25519|.*\.p12|.*\.key)$/i

function isSecretFile(path: string): boolean {
  return SECRET_FILE.test(path) && !/\.env\.example$/i.test(path)
}

function hasSecret(text: string, values: string[]): boolean {
  return SECRET_PATTERNS.some((re) => re.test(text)) || values.some((v) => text.includes(v))
}

/** Files as they are now that look like secrets. Exported for tests. */
export async function findSecrets(
  dir: string,
  files: string[],
  values: string[] = []
): Promise<string[]> {
  const bad: string[] = []
  for (const f of files) {
    if (isSecretFile(f)) {
      bad.push(f)
      continue
    }
    const text = await readFile(join(dir, f), 'utf-8').catch(() => '')
    if (text.length < 2_000_000 && hasSecret(text, values)) bad.push(f)
  }
  return bad
}

/**
 * Files that a `git log -p --no-renames` patch adds secrets to: a secret-looking file
 * added in any commit, or an added line holding a key or a secret value. Exported for tests.
 */
export function findSecretsInPatch(patch: string, values: string[] = []): string[] {
  const bad = new Set<string>()
  let file: string | null = null
  for (const line of patch.split('\n')) {
    if (line.startsWith('diff --git ')) {
      file = null
      continue
    }
    if (line.startsWith('+++ ')) {
      // "+++ /dev/null" is a deleted file: nothing of it is added.
      file = line === '+++ /dev/null' ? null : line.slice(4).replace(/^b\//, '')
      if (file && isSecretFile(file)) bad.add(file)
      continue
    }
    if (file && line.startsWith('+') && hasSecret(line.slice(1), values)) bad.add(file)
  }
  return [...bad]
}

/** The patch of every commit in `range`, or of the whole history when it can't be read. */
async function patchOf(dir: string, range: string | null): Promise<string> {
  const args = (r: string): string[] => [
    'log',
    '-p',
    '--no-renames',
    '--no-color',
    '--no-ext-diff',
    '--no-textconv',
    '--format=',
    '-U0',
    r,
    '--'
  ]
  const first = range ? await gitRun(dir, args(range)) : null
  if (first?.code === 0) return first.stdout
  // No upstream yet (a first upload, or its branch is gone): everything reachable goes up.
  const all = await gitRun(dir, args('HEAD'))
  if (all.code !== 0) throw new Error('Forge couldn’t check the changes for passwords or keys.')
  return all.stdout
}

/** Stops an upload when the commits in `range` (or the whole history) add secrets. */
export async function guardSecrets(dir: string, range: string | null): Promise<void> {
  const values = (await secretValues(dir).catch(() => [])).map(([, v]) => v)
  const bad = findSecretsInPatch(await patchOf(dir, range), values)
  if (bad.length)
    throw new Error(
      `${SECRET_UPLOAD_BLOCKED} ${bad.slice(0, 3).join(', ')} contains a password or key, now or in an earlier version. It has to move into Secrets & keys, and the earlier versions that hold it can't be uploaded.`
    )
}
