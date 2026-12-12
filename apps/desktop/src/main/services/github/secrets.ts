import { readFile } from 'fs/promises'
import { join } from 'path'
import { git } from './git-remote'
import { SECRET_UPLOAD_BLOCKED } from '@shared/constants'

// Never upload secrets: files about to go to GitHub are checked by name and content.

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

/** Stops an upload when the files in `range` (or every tracked file) look like secrets. */
export async function guardSecrets(dir: string, range: string | null): Promise<void> {
  const out = range
    ? await git(dir, ['diff', '--relative', '--name-only', '--diff-filter=AM', range])
    : await git(dir, ['ls-files'])
  const bad = await findSecrets(dir, out.split('\n').filter(Boolean))
  if (bad.length)
    throw new Error(
      `${SECRET_UPLOAD_BLOCKED} ${bad.slice(0, 3).join(', ')} looks like it contains a password or key. It has to move into Secrets & keys before the code is uploaded.`
    )
}
