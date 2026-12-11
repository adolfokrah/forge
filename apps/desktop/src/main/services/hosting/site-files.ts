import { createHash } from 'crypto'
import { access, readdir, readFile, stat } from 'fs/promises'
import { extname, join, relative, sep } from 'path'
import type { Asset } from './types'

const MAX_FILE = 25 * 1024 * 1024
const MAX_FILES = 20_000

/** Folders and files never published. */
export const SKIP = new Set(['node_modules', '.git', '.forge', '.env', '.env.local', '.DS_Store'])
/** Files in a project folder that are for Forge, the AI or the tools, not visitors. */
const PROJECT_ONLY =
  /^(AGENTS\.md|CLAUDE\.md|README(\.md)?|LICENSE(\.md)?|package(-lock)?\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|yarn\.lock|bun\.lockb?|tsconfig\.json)$/i

/** True when the path exists. */
export const exists = (p: string): Promise<boolean> =>
  access(p).then(
    () => true,
    () => false
  )

/** Every publishable file under `root`; `asIs` also leaves out the project's own files. */
export async function listFiles(root: string, dir = root, asIs = false): Promise<string[]> {
  const out: string[] = []
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name) || e.name.startsWith('.env')) continue
    // Publishing the project folder itself: hidden folders (.claude, .github…) and the
    // project's own notes and tool files stay out.
    if (
      asIs &&
      ((e.name.startsWith('.') && e.name !== '.well-known') ||
        (dir === root && PROJECT_ONLY.test(e.name)))
    )
      continue
    const p = join(dir, e.name)
    if (e.isDirectory()) out.push(...(await listFiles(root, p, asIs)))
    else if (e.isFile()) out.push(p)
  }
  return out
}

/** Content types for uploaded files, by extension. */
export const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf'
}

/** Path, size and a 32-character fingerprint for each file. Exported for tests. */
export async function manifestFor(root: string, asIs = false): Promise<Asset[]> {
  const files = await listFiles(root, root, asIs)
  if (!files.length) throw new Error('There’s nothing to publish yet.')
  if (files.length > MAX_FILES) throw new Error(`The site has more than ${MAX_FILES} files.`)
  return Promise.all(
    files.map(async (file) => {
      const s = await stat(file)
      if (s.size > MAX_FILE)
        throw new Error(`${relative(root, file)} is over 25 MB, too big to publish.`)
      const data = await readFile(file)
      const hash = createHash('sha256')
        .update(data)
        .update(extname(file))
        .digest('hex')
        .slice(0, 32)
      return { path: '/' + relative(root, file).split(sep).join('/'), file, hash, size: s.size }
    })
  )
}
