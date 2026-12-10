import { spawnTool as spawn } from '../../lib/spawn'
import { createHash } from 'crypto'
import { access, readdir, readFile, realpath, stat } from 'fs/promises'
import { extname, isAbsolute, join, relative, resolve, sep } from 'path'
import { shell } from 'electron'
import type {
  AdminStats,
  BillingUsage,
  HostingPlan,
  PublishedSite,
  SiteAnalytics,
  SiteDomain,
  SiteDomains
} from '@shared/models'
import { getDb } from '../../lib/db'
import { emit } from '../../lib/events'
import { loadToken, requireToken } from '../github/auth'
import { getUserEnv, which } from '../agents/shell-env'
import { safeGit } from '../history/safe-git'
import { findPackageManager } from '../projects/package-manager'
import { readEnv } from '../settings/project-settings'
import { removeFromProject } from '../files/safe-write'
import { ensureIgnored } from '../projects/gitignore'

// Publishing to Forge hosting (Forge Cloud on Cloudflare). The app builds the site,
// sends Forge Cloud the file list, uploads the files straight to Cloudflare with
// the short-lived upload token Forge Cloud returns, then asks Forge Cloud to put
// the site live. No Forge or Cloudflare keys live in the app; the caller is
// identified by their GitHub sign-in.

export const FORGE_CLOUD = 'https://forge-cloud.forge-live.workers.dev'

const MAX_FILE = 25 * 1024 * 1024
const MAX_FILES = 20_000

class CloudError extends Error {
  constructor(
    message: string,
    /** Forge Cloud's reason, e.g. 'upgrade' when the site needs Pro. */
    public forgeCode?: string
  ) {
    super(message)
  }
}

async function cloud<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${FORGE_CLOUD}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${requireToken()}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers
    }
  }).catch(() => {
    throw new CloudError('Could not reach Forge hosting. Check your internet connection.')
  })
  const body = (await res.json().catch(() => ({}))) as T & { error?: string; code?: string }
  if (!res.ok) throw new CloudError(body.error ?? `Forge hosting said ${res.status}.`, body.code)
  return body
}

/* ---------- Forge's own admin stats ---------- */

/** Whether the signed-in GitHub account is one of Forge's admins (Forge Cloud decides). */
export async function isAdmin(): Promise<boolean> {
  if (!loadToken()) return false
  const res = await fetch(`${FORGE_CLOUD}/v1/admin/me`, {
    headers: { Authorization: `Bearer ${requireToken()}` }
  }).catch(() => null)
  return res?.status === 204
}

export async function adminStats(days: number): Promise<AdminStats> {
  return cloud<AdminStats>(`/v1/admin/stats?days=${days}`)
}

/* ---------- hosting plan (paid through Stripe on Forge Cloud) ---------- */

export async function hostingPlan(fresh = false): Promise<HostingPlan> {
  const b = await cloud<HostingPlan & { limits: Record<string, { serverBytes: number }> }>(
    `/v1/billing${fresh ? '?fresh=1' : ''}`
  )
  return {
    plan: b.plan,
    status: b.status,
    renewsAt: b.renewsAt,
    cancelsAtPeriodEnd: b.cancelsAtPeriodEnd,
    plans: b.plans ?? [],
    sites: b.sites,
    domains: b.domains
  }
}

export const billingUsage = (): Promise<BillingUsage> => cloud<BillingUsage>('/v1/billing/usage')

/** Sets (cents) or removes (null) the monthly limit on extra charges. */
export async function setSpendingCap(cents: number | null): Promise<void> {
  await cloud('/v1/billing/cap', { method: 'PUT', body: JSON.stringify({ cents }) })
}

/** Opens a Stripe invoice page. */
export async function openInvoice(url: string): Promise<void> {
  if (!/^https:\/\/invoice\.stripe\.com\//.test(url)) throw new Error('Not a Stripe invoice link.')
  await shell.openExternal(url)
}

/** Opens Stripe Checkout (upgrade) or Stripe's billing page (manage) in the browser. */
export async function openBilling(kind: 'upgrade' | 'manage'): Promise<void> {
  const { url } = await cloud<{ url: string }>(
    kind === 'upgrade' ? '/v1/billing/checkout' : '/v1/billing/portal',
    { method: 'POST' }
  )
  // Only Stripe's own pages are opened.
  if (!/^https:\/\/(checkout|billing)\.stripe\.com\//.test(url))
    throw new Error('Forge hosting returned an unexpected billing link.')
  await shell.openExternal(url)
}

/* ---------- what this project is published as (kept on this Mac) ---------- */

const key = (projectId: string): string => `site:${projectId}`

export function publishedSite(projectId: string): PublishedSite | null {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(key(projectId)) as
    { value: string } | undefined
  try {
    return row ? (JSON.parse(row.value) as PublishedSite) : null
  } catch {
    return null
  }
}

function remember(projectId: string, site: PublishedSite | null): void {
  const db = getDb()
  if (!site) db.prepare('DELETE FROM kv WHERE key = ?').run(key(projectId))
  else
    db.prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    ).run(key(projectId), JSON.stringify(site))
}

/* ---------- which saved version is live ---------- */

/** The project's latest saved version: the newest commit that touched its folder. */
export async function currentVersion(dir: string): Promise<string | null> {
  const env = await getUserEnv()
  const bin = await which('git', env)
  if (!bin) return null
  const res = await safeGit(bin, dir, ['log', '-1', '--format=%H', '--', '.'], { env })
  return (res.code === 0 && res.stdout.trim()) || null
}

/** True when the project has a newer saved version than the one that is live. */
export async function hasUnpublishedChanges(projectId: string, dir: string): Promise<boolean> {
  const site = publishedSite(projectId)
  if (!site) return false
  if (!site.commit) return true
  return (await currentVersion(dir)) !== site.commit
}

/* ---------- names ---------- */

export function suggestName(projectName: string): string {
  return (
    projectName
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40)
      .replace(/-+$/, '') || 'my-site'
  )
}

export async function checkName(
  name: string
): Promise<{ available: boolean; mine: boolean; reason: string | null; url: string }> {
  return cloud(`/v1/names/${encodeURIComponent(name)}`)
}

/* ---------- build ---------- */

const exists = (p: string): Promise<boolean> =>
  access(p).then(
    () => true,
    () => false
  )

function progress(projectId: string, step: string): void {
  emit('hosting:progress', { projectId, step })
}

/** Builds the site and returns the folder to upload. */
interface WorkerBuild {
  mainModule: string
  modules: { name: string; type: 'esm' | 'wasm' | 'text' | 'json'; content: string }[]
  compatibilityDate: string
  compatibilityFlags: string[]
  assetsConfig: Record<string, unknown> | null
  /** Connections the site's code asks for (Next.js: ASSETS, IMAGES, a link to itself). */
  bindings?: {
    assets: string | null
    images: string | null
    self: string[]
    vars: Record<string, string>
  }
}

interface Built {
  /** The public files. */
  assets: string
  /** The project folder itself (a plain HTML site): its own files for Forge and the AI stay out. */
  asIs?: boolean
  /** The site's server code, when it has one (TanStack Start, Vite + Hono). */
  worker: WorkerBuild | null
}

/**
 * A Cloudflare build (via @cloudflare/vite-plugin) leaves dist/<worker>/wrangler.json
 * describing the server code and where its public files are. Exported for tests.
 */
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

export async function findWorkerBuild(dir: string): Promise<Built | null> {
  const dist = join(dir, 'dist')
  const entries = await readdir(dist, { withFileTypes: true }).catch(() => [])
  for (const e of entries) {
    if (!e.isDirectory()) continue
    const workerDir = join(dist, e.name)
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
    return {
      assets: directory ? await assetsDir(dir, workerDir, directory) : join(dist, 'client'),
      worker: {
        mainModule: cfg.main,
        modules,
        compatibilityDate: cfg.compatibility_date ?? '2025-09-02',
        compatibilityFlags: cfg.compatibility_flags ?? [],
        assetsConfig: Object.keys(assetsConfig).length ? assetsConfig : null
      }
    }
  }
  return null
}

/** Runs a command in the project, streaming its output to Logs. */
/** Exit code and the last lines a command printed (for saying why it failed). */
interface Ran {
  code: number
  tail: string[]
}

async function runIn(projectId: string, dir: string, bin: string, args: string[]): Promise<Ran> {
  const env = await getUserEnv()
  const tail: string[] = []
  const log = (line: string): void => {
    emit('preview:log', { projectId, line })
    tail.push(line)
    if (tail.length > 40) tail.shift()
  }
  return new Promise<Ran>((resolve) => {
    const proc = spawn(bin, args, { cwd: dir, env, stdio: 'pipe' })
    for (const st of [proc.stdout, proc.stderr])
      st.on('data', (d: Buffer) => {
        for (const line of d.toString().split(/\r?\n/)) if (line.trim()) log(line)
      })
    // Couldn't even start (not installed, or not found on this computer): say so in Logs too.
    proc.on('error', (e) => {
      log(`Couldn't run ${bin}: ${e.message}`)
      resolve({ code: 1, tail })
    })
    proc.on('exit', (c) => resolve({ code: c ?? 1, tail }))
  })
}

/**
 * A failed step's message with the reason the tool gave, so the person (and Forge's AI,
 * when they paste it) sees why without opening Logs. Exported for tests.
 */
export function failure(message: string, tail: string[]): Error {
  // eslint-disable-next-line no-control-regex
  const clean = tail.map((l) => l.replace(/\x1b\[[0-9;]*m/g, '').trim()).filter(Boolean)
  const reason =
    [...clean]
      .reverse()
      .find((l) => /error|cannot|could not|couldn't|failed|not found|ENOENT|EPERM/i.test(l)) ??
    clean[clean.length - 1]
  return new Error(reason ? `${message}\n${reason.slice(0, 300)}` : message)
}

/** wrangler.jsonc / wrangler.json at the project root, parsed. Exported for tests. */
export async function readWranglerConfig(dir: string): Promise<Record<string, unknown> | null> {
  for (const f of ['wrangler.jsonc', 'wrangler.json']) {
    const raw = await readFile(join(dir, f), 'utf-8').catch(() => null)
    if (raw !== null) return JSON.parse(stripJsonc(raw)) as Record<string, unknown>
  }
  return null
}

/** Removes comments and trailing commas from JSONC, leaving strings alone. Exported for tests. */
export function stripJsonc(text: string): string {
  let out = ''
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '"') {
      const start = i
      for (i++; i < text.length && text[i] !== '"'; i++) if (text[i] === '\\') i++
      out += text.slice(start, i + 1)
    } else if (ch === '/' && text[i + 1] === '/') {
      while (i < text.length && text[i] !== '\n') i++
      out += '\n'
    } else if (ch === '/' && text[i + 1] === '*') {
      i = text.indexOf('*/', i + 2)
      if (i < 0) break
      i++
    } else out += ch
  }
  return out.replace(/,(\s*[}\]])/g, '$1')
}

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
  if (ran.code !== 0)
    throw failure('Forge couldn’t bundle the site’s server code. More in Logs.', ran.tail)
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
  const main =
    typeof cfg.main === 'string'
      ? cfg.main
          .split('/')
          .pop()!
          .replace(/\.(ts|tsx|mts)$/, '.js')
      : 'index.js'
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
      mainModule: modules.some((m) => m.name === main)
        ? main
        : modules.find((m) => m.type === 'esm')!.name,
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

  // Next.js runs on Cloudflare through OpenNext.
  if ('next' in deps) {
    if (!('@opennextjs/cloudflare' in deps) || !wrangler)
      throw new Error(
        'This Next.js site isn’t set up for Forge hosting yet. Ask Forge: “Get this site ready to publish.”'
      )
    progress(projectId, 'Building your site…')
    const ran = await runIn(projectId, dir, 'npx', [
      '--yes',
      '--package',
      '@opennextjs/cloudflare',
      'opennextjs-cloudflare',
      'build'
    ])
    if (ran.code !== 0)
      throw failure('The site didn’t build. Ask Forge to fix the build; more in Logs.', ran.tail)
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
  if (ran.code !== 0)
    throw failure('The site didn’t build. Ask Forge to fix the build; more in Logs.', ran.tail)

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

/* ---------- files ---------- */

const SKIP = new Set(['node_modules', '.git', '.forge', '.env', '.env.local', '.DS_Store'])
/** Files in a project folder that are for Forge, the AI or the tools, not visitors. */
const PROJECT_ONLY =
  /^(AGENTS\.md|CLAUDE\.md|README(\.md)?|LICENSE(\.md)?|package(-lock)?\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|yarn\.lock|bun\.lockb?|tsconfig\.json)$/i

async function listFiles(root: string, dir = root, asIs = false): Promise<string[]> {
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

const TYPES: Record<string, string> = {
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

interface Asset {
  path: string
  file: string
  hash: string
  size: number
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

/* ---------- secrets: server-only values go to Cloudflare, never into public files ---------- */

const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  // Stripe and Paystack secret and restricted keys, and Stripe webhook secrets.
  /\bsk_(?:live|test)_[0-9A-Za-z]{16,}/,
  /\brk_(?:live|test)_[0-9A-Za-z]{16,}/,
  /\bwhsec_[0-9A-Za-z]{16,}/,
  /\bgh[pousr]_[0-9A-Za-z]{30,}/,
  /\bnapi_[0-9a-z]{20,}/,
  /postgres(ql)?:\/\/[^:\s/]+:[^@\s]+@/,
  // Cloud and AI provider keys that would never belong in a public file.
  /\baws_secret_access_key\s*=/i,
  /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
  /\bsk-ant-[0-9A-Za-z_-]{20,}/,
  /\bsk-(?:proj-)?[0-9A-Za-z_-]{32,}/,
  /\bxox[abprs]-[0-9A-Za-z-]{10,}/,
  // Resend API keys and Sentry auth tokens.
  /\bre_[0-9A-Za-z]{6,}_[0-9A-Za-z]{16,}/,
  /\bsntry[su]_[0-9A-Za-z+/=_-]{20,}/,
  // Notion integration tokens (new and older formats).
  /\bntn_[0-9A-Za-z]{30,}/,
  // PostHog personal API keys (project keys, phc_, are public and fine).
  /\bphx_[0-9A-Za-z]{30,}/,
  /\bsecret_[0-9A-Za-z]{43}\b/,
  /"type"\s*:\s*"service_account"/
]

/** Non-VITE_ values from .env.local: server secrets. Exported for tests. */
export async function serverSecrets(dir: string): Promise<Record<string, string>> {
  const out: Record<string, string> = {}
  for (const v of await readEnv(dir))
    if (v.value && !v.key.startsWith('VITE_') && /^[A-Z_][A-Z0-9_]*$/.test(v.key))
      out[v.key] = v.value
  return out
}

/**
 * Server settings that aren't secret: Neon storage's address, region and bucket names, and
 * the Neon Auth address. The public bucket's address (VITE_NEON_STORAGE_PUBLIC_URL) and the
 * browser's sign-in address (VITE_NEON_AUTH_URL) contain them, so finding them in a page is
 * expected. NEON_AUTH_COOKIE_SECRET stays secret.
 */
const NOT_SECRET = new Set([
  'NEON_STORAGE_URL',
  'NEON_STORAGE_REGION',
  'NEON_STORAGE_BUCKET',
  'NEON_STORAGE_PUBLIC_BUCKET',
  'NEON_AUTH_BASE_URL',
  'NEON_AUTH_JWKS_URL'
])

/**
 * Refuses to publish when a public file contains a secret: a known key format,
 * or the literal value of a server secret from .env.local. Exported for tests.
 */
export async function findLeaks(
  assets: { path: string; file: string }[],
  secrets: Record<string, string>
): Promise<string[]> {
  const values = Object.entries(secrets).filter(([k, v]) => v.length >= 8 && !NOT_SECRET.has(k))
  const leaks: string[] = []
  for (const a of assets) {
    // Every file is searched byte for byte, whatever its extension, except media whose
    // bytes can't hold readable text worth finding (images, fonts, audio, video).
    if (
      /\.(png|jpe?g|gif|webp|avif|ico|bmp|woff2?|ttf|otf|eot|mp3|mp4|m4a|wav|ogg|webm|mov|pdf)$/i.test(
        a.file
      )
    )
      continue
    // A file Forge can't read can't be checked, so it can't be published either.
    const bytes = await readFile(a.file).catch(() => null)
    if (!bytes) return [`${a.path} (Forge couldn’t read it to check it)`]
    if (bytes.length > 50 * 1024 * 1024) continue
    const text = bytes.toString('latin1')
    const hit =
      values.find(([, v]) => text.includes(v))?.[0] ??
      (SECRET_PATTERNS.some((re) => re.test(text)) ? 'a private key' : null)
    if (hit) leaks.push(`${a.path} (${hit})`)
  }
  return leaks
}

/* ---------- publish ---------- */

export async function publish(
  projectId: string,
  dir: string,
  name: string
): Promise<PublishedSite> {
  const built = await build(projectId, dir)
  // Every way of finding the files folder ends here: it must really be inside the project,
  // so a committed link (dist -> ~/.aws) can't publish files from elsewhere on the computer.
  const root = await assetsDir(dir, dir, relative(dir, built.assets))
  progress(projectId, 'Getting your files ready…')
  const assets = await manifestFor(root, built.asIs)
  const secrets = built.worker ? await serverSecrets(dir) : {}
  const leaks = await findLeaks(assets, await serverSecrets(dir))
  if (leaks.length)
    throw new Error(
      `Forge stopped the publish: ${leaks.slice(0, 2).join(', ')} would make a secret public. Ask Forge to keep it in server code only, then publish again.`
    )
  const manifest = Object.fromEntries(assets.map((a) => [a.path, { hash: a.hash, size: a.size }]))

  const start = await cloud<{ jwt: string; buckets: string[][]; uploadUrl: string }>(
    `/v1/sites/${encodeURIComponent(name)}/deploy/start`,
    { method: 'POST', body: JSON.stringify({ manifest }) }
  )

  // Upload what Cloudflare doesn't have yet, straight to Cloudflare.
  const byHash = new Map(assets.map((a) => [a.hash, a]))
  let completion = start.jwt
  let done = 0
  const total = start.buckets.reduce((n, b) => n + b.length, 0)
  for (const bucket of start.buckets) {
    progress(projectId, `Uploading files (${done} of ${total})…`)
    const form = new FormData()
    for (const hash of bucket) {
      const a = byHash.get(hash)
      if (!a) continue
      const b64 = (await readFile(a.file)).toString('base64')
      form.append(
        hash,
        new Blob([b64], {
          type: TYPES[extname(a.file).toLowerCase()] ?? 'application/octet-stream'
        }),
        hash
      )
    }
    const res = await fetch(start.uploadUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${start.jwt}` },
      body: form
    })
    const body = (await res.json().catch(() => ({}))) as {
      result?: { jwt?: string }
      errors?: { message: string }[]
    }
    if (!res.ok)
      throw new Error(body.errors?.[0]?.message ?? `Uploading files failed (${res.status}).`)
    if (body.result?.jwt) completion = body.result.jwt
    done += bucket.length
  }

  progress(projectId, 'Putting it live…')
  const spa = !(await exists(join(root, '404.html')))
  const site = await cloud<{ url: string; name: string }>(
    `/v1/sites/${encodeURIComponent(name)}/deploy/finish`,
    {
      method: 'POST',
      body: JSON.stringify({
        jwt: completion,
        spa,
        projectId,
        worker: built.worker
          ? {
              mainModule: built.worker.mainModule,
              modules: built.worker.modules,
              compatibilityDate: built.worker.compatibilityDate,
              compatibilityFlags: built.worker.compatibilityFlags
            }
          : null,
        assetsConfig: built.worker?.assetsConfig ?? null,
        bindings: built.worker?.bindings ?? undefined,
        secrets
      })
    }
  )
  const published: PublishedSite = {
    name: site.name,
    url: site.url,
    publishedAt: new Date().toISOString(),
    commit: await currentVersion(dir)
  }
  remember(projectId, published)
  progress(projectId, '')
  return published
}

export async function unpublish(projectId: string): Promise<void> {
  const site = publishedSite(projectId)
  if (!site) return
  await cloud(`/v1/sites/${encodeURIComponent(site.name)}`, { method: 'DELETE' })
  remember(projectId, null)
}

/* ---------- customer domains (Pro) ---------- */

const sitePath = (projectId: string): string => {
  const site = publishedSite(projectId)
  if (!site) throw new Error('Publish the site first, then connect your domain.')
  return `/v1/sites/${encodeURIComponent(site.name)}/domains`
}

export const siteDomains = (projectId: string): Promise<SiteDomains> =>
  cloud<SiteDomains>(sitePath(projectId))

export const connectDomain = (projectId: string, hostname: string): Promise<SiteDomain> =>
  cloud<SiteDomain>(sitePath(projectId), { method: 'POST', body: JSON.stringify({ hostname }) })

/** Asks Forge Cloud to look for the domain's TXT proof now. */
export const checkDomain = (projectId: string, hostname: string): Promise<SiteDomain> =>
  cloud<SiteDomain>(`${sitePath(projectId)}/${encodeURIComponent(hostname)}/check`, {
    method: 'POST'
  })

export async function disconnectDomain(projectId: string, hostname: string): Promise<void> {
  await cloud(`${sitePath(projectId)}/${encodeURIComponent(hostname)}`, { method: 'DELETE' })
}

export async function siteAnalytics(projectId: string, days: number): Promise<SiteAnalytics> {
  const site = publishedSite(projectId)
  if (!site) throw new Error('This project isn’t published yet.')
  return cloud<SiteAnalytics>(`/v1/sites/${encodeURIComponent(site.name)}/analytics?days=${days}`)
}
