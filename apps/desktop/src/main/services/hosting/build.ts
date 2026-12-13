import { readdir, readFile } from 'fs/promises'
import { extname, join, relative, sep } from 'path'
import { getUserEnv } from '../agents/shell-env'
import { findPackageManager } from '../projects/package-manager'
import { removeFromProject } from '../files/safe-write'
import { ensureIgnored } from '../projects/gitignore'
import { failure, progress, runIn } from './build-step'
import { entryModule } from './entry-module'
import { unsupportedFramework } from './framework'
import { exists, listFiles, SKIP } from './site-files'
import type { Built } from './types'
import { assetsDir, findWorkerBuild, readWranglerConfig } from './worker-config'

/**
 * Any other Cloudflare project (Next.js via OpenNext, Astro, SvelteKit…): Wrangler
 * bundles the server code without deploying, then Forge uploads it.
 */
async function wranglerBundle(
  projectId: string,
  dir: string,
  cfg: Record<string, unknown>
): Promise<Built> {
  await ensureIgnored(dir, '.forge/')
  // Checked part by part, so a .forge link can't point the delete somewhere else.
  await removeFromProject(dir, '.forge/build')
  const out = join(dir, '.forge', 'build')
  progress(projectId, 'Bundling the server code…')
  const ran = await runIn(projectId, dir, 'npx', [
    '--yes',
    'wrangler',
    'deploy',
    '--dry-run',
    '--outdir',
    out
  ])
  if (ran.code !== 0) throw failure('Forge couldn’t bundle the site’s server code.', ran.tail)
  const files = (await listFiles(out)).filter((f) => !/\.map$|README\.md$/.test(f))
  const modules = await Promise.all(
    files.map(async (f) => {
      const name = relative(out, f).split(sep).join('/')
      const ext = extname(f).toLowerCase()
      const type =
        ext === '.wasm' ? 'wasm' : ext === '.json' ? 'json' : /\.(m?js)$/.test(ext) ? 'esm' : 'text'
      const data = await readFile(f)
      return {
        name,
        type,
        content: type === 'wasm' ? data.toString('base64') : data.toString('utf-8')
      } as const
    })
  )
  // Wrangler names the bundle after the entry in the config (src/server.ts → server.js),
  // but a Vite + Cloudflare project builds to index.js whatever the config says.
  const wanted =
    typeof cfg.main === 'string'
      ? cfg.main
          .split('/')
          .pop()!
          .replace(/\.(ts|tsx|mts)$/, '.js')
      : 'index.js'
  const main = entryModule(modules, wanted)
  if (!main)
    throw new Error(
      'Forge couldn’t find the site’s server entry: no bundled file has a default export with a fetch handler.'
    )
  const assets = (cfg.assets ?? {}) as { directory?: string; binding?: string } & Record<
    string,
    unknown
  >
  const { directory, binding, ...assetsConfig } = assets
  const services = Array.isArray(cfg.services)
    ? (cfg.services as { binding: string; service: string }[])
    : []
  const self = services.filter((x) => x.service === cfg.name).map((x) => x.binding)
  if (services.length > self.length)
    throw new Error(
      'This site connects to other Cloudflare Workers, which Forge hosting doesn’t support yet.'
    )
  const vars = Object.fromEntries(
    Object.entries((cfg.vars ?? {}) as Record<string, unknown>).filter(
      ([, v]) => typeof v === 'string'
    )
  ) as Record<string, string>
  return {
    assets: directory ? await assetsDir(dir, dir, directory) : join(dir, 'public'),
    worker: {
      mainModule: main,
      modules,
      compatibilityDate: (cfg.compatibility_date as string) ?? '2025-09-02',
      compatibilityFlags: (cfg.compatibility_flags as string[]) ?? [],
      assetsConfig: Object.keys(assetsConfig).length ? assetsConfig : null,
      bindings: {
        assets: binding ?? null,
        images: ((cfg.images as { binding?: string } | undefined)?.binding as string) ?? null,
        self,
        vars
      }
    }
  }
}

/** True when the project has PHP files near the top (Forge hosting can't run them). */
async function hasPhp(dir: string, depth = 2): Promise<boolean> {
  for (const e of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (e.isFile() && /\.php$/i.test(e.name)) return true
    if (e.isDirectory() && depth > 0 && !SKIP.has(e.name) && !e.name.startsWith('.'))
      if (await hasPhp(join(dir, e.name), depth - 1)) return true
  }
  return false
}

const PHP_MESSAGE =
  'Forge hosting can’t run PHP. Save the site to GitHub and publish it from a PHP host, or ask Forge to turn it into a site Forge can host.'

/** A plain HTML site (index.html at the top, nothing to build) is published as it is. */
async function asIs(dir: string): Promise<Built> {
  if (await hasPhp(dir)) throw new Error(PHP_MESSAGE)
  if (!(await exists(join(dir, 'index.html'))))
    throw new Error('Forge couldn’t find the site’s home page (index.html).')
  return { assets: dir, worker: null, asIs: true }
}

/** What to publish and how. Exported for tests. */
export async function build(projectId: string, dir: string): Promise<Built> {
  const pkgRaw = await readFile(join(dir, 'package.json'), 'utf-8').catch(() => null)
  if (!pkgRaw) return asIs(dir)
  const pkg = JSON.parse(pkgRaw) as {
    scripts?: Record<string, string>
    dependencies?: Record<string, string>
    devDependencies?: Record<string, string>
  }
  const deps = { ...pkg.dependencies, ...pkg.devDependencies }
  const wrangler = await readWranglerConfig(dir)

  // Say which framework can't run here before starting a build that would fail.
  const unsupported = unsupportedFramework(deps, wrangler)
  if (unsupported) throw new Error(unsupported)

  // Next.js runs on Cloudflare through OpenNext.
  if ('next' in deps) {
    if (!('@opennextjs/cloudflare' in deps) || !wrangler)
      throw new Error('This Next.js site isn’t set up for Forge hosting yet.')
    progress(projectId, 'Building your site…')
    const ran = await runIn(projectId, dir, 'npx', [
      '--yes',
      '--package',
      '@opennextjs/cloudflare',
      'opennextjs-cloudflare',
      'build'
    ])
    if (ran.code !== 0) throw failure('The site didn’t build.', ran.tail)
    return wranglerBundle(projectId, dir, wrangler)
  }

  if (!pkg.scripts?.build) {
    // A plain HTML site with a package.json only for its tools (a local server, say).
    if (await exists(join(dir, 'index.html'))) return asIs(dir)
    if (await hasPhp(dir)) throw new Error(PHP_MESSAGE)
    throw new Error('This project has no build step, so Forge can’t publish it yet.')
  }
  progress(projectId, 'Building your site…')
  const env = await getUserEnv()
  const pm = await findPackageManager(env, dir)
  const ran = await runIn(projectId, dir, pm.bin, pm.run('build', []))
  if (ran.code !== 0) throw failure('The site didn’t build.', ran.tail)

  // Vite + Cloudflare plugin (TanStack Start, Vite + Hono): already bundled in dist/.
  const workerBuild = await findWorkerBuild(dir)
  if (workerBuild) return workerBuild
  // Other Cloudflare projects (Astro, SvelteKit…): Wrangler bundles them.
  if (wrangler?.main) return wranglerBundle(projectId, dir, wrangler)
  for (const candidate of ['dist', 'build', 'out', '.output/public'])
    if (await exists(join(dir, candidate, 'index.html')))
      return { assets: join(dir, candidate), worker: null }
  throw new Error('The build finished but Forge couldn’t find the built site (no dist/index.html).')
}
