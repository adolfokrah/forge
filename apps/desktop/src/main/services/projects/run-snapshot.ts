import { lstat, readdir, readlink, realpath, stat } from 'fs/promises'
import { isAbsolute, join, relative } from 'path'

// A quick record of the files that run when the preview starts but that git can't
// show as changed: installed packages (gitignored) and config files in folders that
// aren't git repos. Taken before and after an "Always ask" reply, so anything the AI
// changed there waits for the person, even when git reports nothing.

/** Each part stops after this many entries, so a huge project stays quick. */
const CONFIG_ENTRIES = 6000
/** Files in installed packages. Past this the snapshot is incomplete and the reply waits. */
const PACKAGE_ENTRIES = 150_000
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
  '.pnpmfile.cjs',
  'yarn.lock',
  'bun.lock',
  'bun.lockb',
  'bunfig.toml',
  '.npmrc',
  '.yarnrc',
  '.yarnrc.yml',
  // Yarn Plug'n'Play: these load instead of node_modules.
  '.pnp.cjs',
  '.pnp.js',
  '.pnp.loader.mjs',
  '.forge/start.json'
]
/**
 * Caches the running dev server writes into node_modules by itself (Vite's pre-bundled
 * packages and compiled config). They change while the preview runs whatever the AI
 * did, so counting them stopped the preview after every reply. What's in them comes
 * from packages and config that are tracked, and the project's own code, which runs
 * in the preview anyway.
 */
const DEV_CACHES = new Set(['node_modules/.vite', 'node_modules/.vite-temp'])
/** Folders whose every file runs (Yarn's own copy and its plugins). */
const ROOT_DIRS = ['.yarn/releases', '.yarn/plugins']
const RUN_NAME = /\.config\.(js|cjs|mjs|ts|mts|cts)$|^\.(postcssrc|babelrc)(\.\w+)?$/

/** File → size and times. `complete` is false when a limit cut the walk short. */
export interface RunSnapshot {
  files: Map<string, string>
  complete: boolean
}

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

export async function snapshotRunInputs(
  dir: string,
  limits = { config: CONFIG_ENTRIES, packages: PACKAGE_ENTRIES }
): Promise<RunSnapshot> {
  const files = new Map<string, string>()
  let complete = true
  const put = async (rel: string): Promise<void> => {
    const m = await mark(join(dir, rel))
    if (m) files.set(rel, m)
  }

  for (const f of ROOT_FILES) await put(f)

  // Config files at the top and a few folders down (apps/web/vite.config.ts and such).
  let configSeen = 0
  const walk = async (rel: string, depth: number): Promise<void> => {
    if (depth > CONFIG_DEPTH) return
    const entries = await readdir(join(dir, rel), { withFileTypes: true }).catch(() => [])
    for (const e of entries) {
      if (++configSeen > limits.config) {
        complete = false
        return
      }
      const r = rel ? `${rel}/${e.name}` : e.name
      if (e.isDirectory() && !SKIP_DIRS.has(e.name)) await walk(r, depth + 1)
      else if (!e.isDirectory() && RUN_NAME.test(e.name)) await put(r)
    }
  }
  await walk('', 0)

  // Installed packages: every file in them (links followed once, so pnpm's store
  // inside node_modules is covered), with their own budget.
  let packageSeen = 0
  const visited = new Set<string>()
  const root = await realpath(dir).catch(() => dir)
  const walkFiles = async (rel: string): Promise<void> => {
    if (!complete) return
    const real = await realpath(join(dir, rel)).catch(() => null)
    if (!real || visited.has(real)) return
    // Only follow links that stay inside the project.
    const inside = relative(root, real)
    if (inside.startsWith('..') || isAbsolute(inside)) return
    visited.add(real)
    for (const e of await readdir(join(dir, rel), { withFileTypes: true }).catch(() => [])) {
      if (++packageSeen > limits.packages) {
        complete = false
        return
      }
      const r = `${rel}/${e.name}`
      if (DEV_CACHES.has(r)) continue
      await put(r)
      const linkedDir =
        e.isSymbolicLink() && (await stat(join(dir, r)).catch(() => null))?.isDirectory()
      if (e.isDirectory() || linkedDir) await walkFiles(r)
    }
  }
  for (const d of ROOT_DIRS) await walkFiles(d)
  await walkFiles('node_modules')
  return { files, complete }
}

/**
 * Paths added, removed or changed between two snapshots. Null when either one is
 * incomplete: what changed can't be known, so the reply waits for the person.
 */
export function snapshotChanges(before: RunSnapshot, after: RunSnapshot): string[] | null {
  if (!before.complete || !after.complete) return null
  const out = new Set<string>()
  for (const [k, v] of before.files) if (after.files.get(k) !== v) out.add(k)
  for (const k of after.files.keys()) if (!before.files.has(k)) out.add(k)
  return [...out].sort()
}
