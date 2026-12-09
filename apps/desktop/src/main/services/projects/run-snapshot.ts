import { lstat, readdir, readlink, stat } from 'fs/promises'
import { join, relative, resolve } from 'path'

// A quick record of the files that run when the preview starts but that git can't
// show as changed: installed packages (gitignored) and config files in folders that
// aren't git repos. Taken before and after an "Always ask" reply, so anything the AI
// changed there waits for the person, even when git reports nothing.

/** Stops walking after this many entries, so a huge project stays quick. */
const MAX_ENTRIES = 6000
const CONFIG_DEPTH = 3
const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'out',
  '.next',
  '.output',
  '.wrangler'
])
const ROOT_FILES = [
  'package.json',
  'package-lock.json',
  'npm-shrinkwrap.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'yarn.lock',
  'bun.lock',
  'bun.lockb',
  'bunfig.toml',
  '.npmrc',
  '.yarnrc',
  '.yarnrc.yml',
  '.forge/start.json'
]
const RUN_NAME = /\.config\.(js|cjs|mjs|ts|mts|cts)$|^\.(postcssrc|babelrc)(\.\w+)?$/

export type RunSnapshot = Map<string, string>

async function mark(path: string): Promise<string | null> {
  const s = await lstat(path).catch(() => null)
  if (!s) return null
  if (s.isSymbolicLink()) {
    const to = await readlink(path).catch(() => '?')
    const t = await stat(path).catch(() => null)
    return `link:${to}:${t ? `${t.size}:${t.mtimeMs}:${t.ctimeMs}` : 'missing'}`
  }
  return `${s.size}:${s.mtimeMs}:${s.ctimeMs}`
}

export async function snapshotRunInputs(dir: string): Promise<RunSnapshot> {
  const snap: RunSnapshot = new Map()
  let seen = 0
  const put = async (rel: string): Promise<void> => {
    const m = await mark(join(dir, rel))
    if (m) snap.set(rel, m)
  }

  for (const f of ROOT_FILES) await put(f)

  // Config files at the top and a few folders down (apps/web/vite.config.ts and such).
  const walk = async (rel: string, depth: number): Promise<void> => {
    if (depth > CONFIG_DEPTH || seen > MAX_ENTRIES) return
    const entries = await readdir(join(dir, rel), { withFileTypes: true }).catch(() => [])
    for (const e of entries) {
      if (++seen > MAX_ENTRIES) return
      const r = rel ? `${rel}/${e.name}` : e.name
      if (e.isDirectory() && !SKIP_DIRS.has(e.name)) await walk(r, depth + 1)
      else if (!e.isDirectory() && RUN_NAME.test(e.name)) await put(r)
    }
  }
  await walk('', 0)

  // Installed packages: every command in node_modules/.bin and the file it points to,
  // and each package's package.json.
  const bin = 'node_modules/.bin'
  for (const name of await readdir(join(dir, bin)).catch(() => [] as string[])) {
    if (++seen > MAX_ENTRIES) break
    const rel = `${bin}/${name}`
    await put(rel)
    const to = await readlink(join(dir, rel)).catch(() => null)
    if (to) {
      const target = resolve(join(dir, bin), to)
      const targetRel = relative(dir, target)
      if (!targetRel.startsWith('..')) await put(targetRel)
    }
  }
  const packages = async (rel: string): Promise<void> => {
    for (const e of await readdir(join(dir, rel), { withFileTypes: true }).catch(() => [])) {
      if (++seen > MAX_ENTRIES) return
      if (e.name.startsWith('.')) continue
      if (e.name.startsWith('@') && rel === 'node_modules') await packages(`${rel}/${e.name}`)
      else if (e.isDirectory() || e.isSymbolicLink()) await put(`${rel}/${e.name}/package.json`)
    }
  }
  await packages('node_modules')
  return snap
}

/** Paths added, removed or changed between two snapshots. */
export function snapshotChanges(before: RunSnapshot, after: RunSnapshot): string[] {
  const out = new Set<string>()
  for (const [k, v] of before) if (after.get(k) !== v) out.add(k)
  for (const k of after.keys()) if (!before.has(k)) out.add(k)
  return [...out].sort()
}
