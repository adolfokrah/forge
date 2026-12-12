import { readdir, readFile, realpath } from 'fs/promises'
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'path'
import { entryModule } from './entry-module'
import { stripJsonc } from './jsonc'
import { listFiles } from './site-files'
import type { Built } from './types'

/**
 * The assets folder a wrangler config names (relative to the config in `from`). It must
 * stay inside the project, or Forge would publish files from elsewhere on the computer.
 */
export async function assetsDir(project: string, from: string, directory: string): Promise<string> {
  const dir = resolve(from, directory)
  const root = await realpath(project).catch(() => project)
  const real = await realpath(dir).catch(() => dir)
  if (isAbsolute(directory) || (real !== root && !real.startsWith(root + sep)))
    throw new Error('This site’s files folder is outside the project, so Forge won’t publish it.')
  return dir
}

/**
 * Where a Cloudflare build (via @cloudflare/vite-plugin) may have put its wrangler.json:
 * first where the plugin's own pointer says (.wrangler/deploy/config.json, what
 * `wrangler deploy` itself follows, whatever the build folder is called), then every
 * folder in dist/.
 */
async function workerDirs(dir: string): Promise<string[]> {
  const dirs: string[] = []
  const pointer = await readFile(join(dir, '.wrangler', 'deploy', 'config.json'), 'utf-8').catch(
    () => null
  )
  if (pointer)
    try {
      const { configPath } = JSON.parse(pointer) as { configPath?: unknown }
      if (typeof configPath === 'string' && !isAbsolute(configPath))
        dirs.push(resolve(dir, '.wrangler', 'deploy', dirname(configPath)))
    } catch {
      // not the plugin's pointer: look in dist/
    }
  const dist = join(dir, 'dist')
  for (const e of await readdir(dist, { withFileTypes: true }).catch(() => []))
    if (e.isDirectory()) dirs.push(join(dist, e.name))
  return dirs
}

/**
 * A Cloudflare build (via @cloudflare/vite-plugin) leaves <build>/<worker>/wrangler.json
 * describing the server code and where its public files are. Exported for tests.
 */
export async function findWorkerBuild(dir: string): Promise<Built | null> {
  for (const workerDir of await workerDirs(dir)) {
    const raw = await readFile(join(workerDir, 'wrangler.json'), 'utf-8').catch(() => null)
    if (!raw) continue
    const cfg = JSON.parse(raw) as {
      main?: string
      compatibility_date?: string
      compatibility_flags?: string[]
      assets?: { directory?: string; binding?: string } & Record<string, unknown>
    }
    if (!cfg.main) continue
    // dist/ (or the folder in it) could be a link out of the project: read server code only from inside.
    await assetsDir(dir, dir, relative(dir, workerDir))
    const files = (await listFiles(workerDir)).filter((f) => !/\.map$|wrangler\.json$/.test(f))
    const modules = await Promise.all(
      files.map(async (f) => {
        const name = relative(workerDir, f).split(sep).join('/')
        const ext = extname(f).toLowerCase()
        const type =
          ext === '.wasm'
            ? 'wasm'
            : ext === '.json'
              ? 'json'
              : /\.(m?js)$/.test(ext)
                ? 'esm'
                : 'text'
        const data = await readFile(f)
        return {
          name,
          type,
          content: type === 'wasm' ? data.toString('base64') : data.toString('utf-8')
        } as const
      })
    )
    const { directory, binding: _binding, ...assetsConfig } = cfg.assets ?? {}
    void _binding
    const main = entryModule(modules, cfg.main.replace(/^\.\//, ''))
    if (!main)
      throw new Error(
        'Forge couldn’t find the site’s server entry: no bundled file has a default export with a fetch handler.'
      )
    return {
      assets: directory
        ? await assetsDir(dir, workerDir, directory)
        : join(workerDir, '..', 'client'),
      worker: {
        mainModule: main,
        modules,
        compatibilityDate: cfg.compatibility_date ?? '2025-09-02',
        compatibilityFlags: cfg.compatibility_flags ?? [],
        assetsConfig: Object.keys(assetsConfig).length ? assetsConfig : null
      }
    }
  }
  return null
}

/** wrangler.jsonc / wrangler.json at the project root, parsed. Exported for tests. */
export async function readWranglerConfig(dir: string): Promise<Record<string, unknown> | null> {
  for (const f of ['wrangler.jsonc', 'wrangler.json']) {
    const raw = await readFile(join(dir, f), 'utf-8').catch(() => null)
    if (raw !== null) return JSON.parse(stripJsonc(raw)) as Record<string, unknown>
  }
  return null
}
