import { writeFile } from 'fs/promises'
import type { AuthStatus, StorageList, StorageStatus } from '@shared/models'
import { getDb } from '../../lib/db'
import { readEnv, writeEnv } from '../settings/project-settings'
import { neonApi, type Fetch, type NeonApi, type NeonBranch } from './neon-api'
import { accountToken, addedIds } from './registry'

// Neon file storage: S3-compatible buckets on the project's Neon branch. Forge sets them up
// with the person's Neon API key (Keychain) and gives the site only a key that can read and
// write this branch's files. The Neon tab's Storage section uses the API key here, in the
// main process; nothing in the renderer or the site ever sees it.

/** What the site gets in .env.local. The secret is server-only; the public URL is safe. */
export const STORAGE_ENV = {
  keyId: 'NEON_STORAGE_KEY_ID',
  secret: 'NEON_STORAGE_SECRET',
  url: 'NEON_STORAGE_URL',
  region: 'NEON_STORAGE_REGION',
  bucket: 'NEON_STORAGE_BUCKET',
  publicBucket: 'NEON_STORAGE_PUBLIC_BUCKET',
  publicUrl: 'VITE_NEON_STORAGE_PUBLIC_URL'
} as const

/** Images the Storage section shows as thumbnails, up to this size. */
const THUMB_MAX = 2 * 1024 * 1024
const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg)$/i

/** Bucket names: lowercase letters, digits and hyphens, 3-63 long, starting and ending with a letter or digit. */
export function bucketNames(siteName: string): { files: string; public: string } {
  const base =
    siteName
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48)
      .replace(/-+$/, '') || 'site'
  return { files: `${base}-files`, public: `${base}-public` }
}

/** The Postgres host in the project's DATABASE_URL, if it's a Neon one. */
export function neonHost(databaseUrl: string | undefined): string | null {
  if (!databaseUrl) return null
  try {
    const host = new URL(databaseUrl).hostname
    return /\.neon\.tech$/.test(host) && host.startsWith('ep-') ? host : null
  } catch {
    return null
  }
}

/** Keeps files whose name contains the search, ignoring case. */
export function matchesSearch(key: string, search: string): boolean {
  const s = search.trim().toLowerCase()
  return !s || key.toLowerCase().includes(s)
}

/* ---------- which Neon branch a project uses ---------- */

// The first branch Forge sets up for a project is pinned to it. .env.local can be edited by
// the AI, so a DATABASE_URL that later names a different Neon project or branch is never
// followed on its own: the account-wide key would otherwise create buckets, keys and sign-in
// on whatever project that address belongs to. The Neon tab asks the person first.

const branchKey = (projectId: string): string => `neon-branch:${projectId}`

type Pinned = NeonBranch & { host: string }

function pinned(projectId: string): Pinned | null {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(branchKey(projectId)) as
    { value: string } | undefined
  try {
    const v = row ? (JSON.parse(row.value) as Pinned) : null
    return v && typeof v.project === 'string' && typeof v.branch === 'string' ? v : null
  } catch {
    return null
  }
}

function remember(projectId: string, host: string, b: NeonBranch): void {
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(branchKey(projectId), JSON.stringify({ host, project: b.project, branch: b.branch }))
}

export interface Context {
  api: NeonApi
  branch: NeonBranch
  env: { key: string; value: string }[]
}

export type Found = { ok: true; ctx: Context } | { ok: false; status: StorageStatus & AuthStatus }

/**
 * The Neon API and branch behind a project, or why there isn't one. Shared with auth.ts.
 * With `rebind`, a DATABASE_URL that moved to another Neon project or branch becomes the
 * project's branch (only ever from the person's own click in the Neon tab).
 */
export async function context(
  projectId: string,
  dir: string,
  fetchImpl?: Fetch,
  opts: { rebind?: boolean } = {}
): Promise<Found> {
  if (!addedIds(projectId).includes('neon')) return { ok: false, status: { state: 'off' } }
  const token = accountToken('neon')
  if (!token) return { ok: false, status: { state: 'no-account' } }
  const env = await readEnv(dir)
  const host = neonHost(env.find((v) => v.key === 'DATABASE_URL')?.value)
  if (!host) return { ok: false, status: { state: 'no-database' } }
  const api = neonApi(token, fetchImpl)
  const pin = pinned(projectId)
  if (pin && pin.host === host) return { ok: true, ctx: { api, branch: pin, env } }
  const found = await api.findBranch(host)
  if (!found) throw new Error("Forge couldn't find this site's database in your Neon account.")
  const same = pin && pin.project === found.project && pin.branch === found.branch
  if (pin && !same && !opts.rebind) return { ok: false, status: { state: 'moved' } }
  remember(projectId, host, found)
  return { ok: true, ctx: { api, branch: found, env } }
}

/**
 * The person chose to use the Neon project the site's DATABASE_URL now points at. The old
 * project's storage key and sign-in address are dropped from .env.local, so storage and
 * sign-in get set up again on the new one (the cookie secret stays).
 */
export async function useCurrentNeonProject(
  projectId: string,
  dir: string,
  fetchImpl?: Fetch
): Promise<StorageStatus> {
  const before = pinned(projectId)
  const found = await context(projectId, dir, fetchImpl, { rebind: true })
  if (!found.ok) return found.status
  const { branch, env } = found.ctx
  if (before && (before.project !== branch.project || before.branch !== branch.branch)) {
    const drop = new Set<string>([
      ...Object.values(STORAGE_ENV),
      'NEON_AUTH_BASE_URL',
      'NEON_AUTH_JWKS_URL',
      'VITE_NEON_AUTH_URL'
    ])
    await writeEnv(
      dir,
      env.filter((e) => !drop.has(e.key))
    )
  }
  return storageStatus(projectId, dir, fetchImpl)
}

const value = (env: Context['env'], key: string): string =>
  env.find((v) => v.key === key)?.value ?? ''

const isSetUp = (env: Context['env']): boolean =>
  [STORAGE_ENV.keyId, STORAGE_ENV.secret, STORAGE_ENV.url, STORAGE_ENV.bucket].every(
    (k) => !!value(env, k)
  )

/** Where file storage stands for a project. Asks Neon only when it isn't set up yet. */
export async function storageStatus(
  projectId: string,
  dir: string,
  fetchImpl?: Fetch
): Promise<StorageStatus> {
  const found = await context(projectId, dir, fetchImpl)
  if (!found.ok) return found.status
  const { api, branch, env } = found.ctx
  if (isSetUp(env)) return { state: 'ready', buckets: await api.buckets(branch) }
  const info = await api.storage(branch)
  if (!info) return { state: 'unavailable' }
  return { state: 'not-set-up' }
}

/**
 * Sets up file storage once: a private bucket for uploads, a public one for files everyone
 * may see (product photos), and a storage-only key for the site. Safe to call again.
 */
export async function setUpStorage(
  projectId: string,
  dir: string,
  siteName: string,
  fetchImpl?: Fetch
): Promise<StorageStatus> {
  const found = await context(projectId, dir, fetchImpl)
  if (!found.ok) return found.status
  const { api, branch, env } = found.ctx
  if (isSetUp(env)) return { state: 'ready', buckets: await api.buckets(branch) }
  const info = await api.storage(branch)
  if (!info) return { state: 'unavailable' }

  const names = bucketNames(siteName)
  const have = new Set((await api.buckets(branch)).map((b) => b.name))
  if (!have.has(names.files)) await api.createBucket(branch, names.files, false)
  if (!have.has(names.public)) await api.createBucket(branch, names.public, true)
  // Keep a complete key the site already has; replace a broken one, revoking the old key so
  // keys don't pile up on the branch.
  const oldId = value(env, STORAGE_ENV.keyId)
  const key =
    oldId && value(env, STORAGE_ENV.secret)
      ? { id: oldId, secret: value(env, STORAGE_ENV.secret) }
      : await api.storageKey(branch, `forge-${names.files}`.slice(0, 200))
  if (oldId && key.id !== oldId) await api.revokeStorageKey(branch, oldId).catch(() => undefined)

  const set = (k: string, v: string): void => {
    const i = env.findIndex((e) => e.key === k)
    if (i >= 0) env[i] = { ...env[i], value: v }
    else env.push({ key: k, value: v })
  }
  set(STORAGE_ENV.keyId, key.id)
  set(STORAGE_ENV.secret, key.secret)
  set(STORAGE_ENV.url, info.endpoint)
  set(STORAGE_ENV.region, info.region)
  set(STORAGE_ENV.bucket, names.files)
  set(STORAGE_ENV.publicBucket, names.public)
  set(STORAGE_ENV.publicUrl, `${info.endpoint}/${names.public}`)
  await writeEnv(dir, env)
  return { state: 'ready', buckets: await api.buckets(branch) }
}

/**
 * Before an AI reply: once the site has a Neon database, give it file storage too, so the
 * AI never reaches for another provider. Quick when it's already there (no Neon call).
 */
export async function ensureStorage(
  projectId: string,
  dir: string,
  siteName: string
): Promise<void> {
  if (!addedIds(projectId).includes('neon') || !accountToken('neon')) return
  const env = await readEnv(dir)
  if (isSetUp(env) || !neonHost(env.find((v) => v.key === 'DATABASE_URL')?.value)) return
  await Promise.race([
    setUpStorage(projectId, dir, siteName),
    new Promise((resolve) => setTimeout(resolve, 15_000))
  ])
}

/* ---------- the Storage section ---------- */

async function ready(projectId: string, dir: string, fetchImpl?: Fetch): Promise<Context> {
  const found = await context(projectId, dir, fetchImpl)
  if (!found.ok)
    throw new Error(
      found.status.state === 'moved'
        ? 'This site’s database now points at a different Neon project. Choose it in the Neon tab first.'
        : 'File storage is not set up for this site.'
    )
  return found.ctx
}

async function knownBucket(ctx: Context, bucket: string): Promise<void> {
  if (!(await ctx.api.buckets(ctx.branch)).some((b) => b.name === bucket))
    throw new Error('That bucket no longer exists.')
}

/**
 * One page of a bucket's files. With a search, keeps reading pages (up to 10) until it has
 * enough matches, since Neon can only filter by the start of a name.
 */
export async function listFiles(
  projectId: string,
  dir: string,
  bucket: string,
  opts: { cursor: string | null; search: string },
  fetchImpl?: Fetch
): Promise<StorageList> {
  const ctx = await ready(projectId, dir, fetchImpl)
  await knownBucket(ctx, bucket)
  const files: StorageList['files'] = []
  let cursor = opts.cursor
  for (let page = 0; page < (opts.search.trim() ? 10 : 1); page++) {
    const r = await ctx.api.objects(ctx.branch, bucket, { cursor: cursor ?? undefined, limit: 200 })
    files.push(
      ...r.objects
        .filter((o) => matchesSearch(o.key, opts.search))
        .map((o) => ({ ...o, image: IMAGE.test(o.key) }))
    )
    cursor = r.cursor
    if (!cursor || files.length >= 50) break
  }
  return { files, cursor }
}

/** Fetches through a short-lived link, so the API key never goes to the storage host. */
async function download(ctx: Context, bucket: string, key: string, f: Fetch): Promise<Response> {
  const link = await ctx.api.presign(ctx.branch, bucket, key, 'download')
  const res = await f(link.url, { headers: link.headers })
  if (!res.ok) throw new Error(`Neon storage answered ${res.status}.`)
  return res
}

/** A small image as a data URL (the app's pages only load images from itself). */
export async function fileThumbnail(
  projectId: string,
  dir: string,
  bucket: string,
  key: string,
  fetchImpl: Fetch = fetch
): Promise<string | null> {
  if (!IMAGE.test(key)) return null
  const ctx = await ready(projectId, dir, fetchImpl)
  await knownBucket(ctx, bucket)
  const res = await download(ctx, bucket, key, fetchImpl)
  if (Number(res.headers.get('content-length') ?? 0) > THUMB_MAX) return null
  const bytes = Buffer.from(await res.arrayBuffer())
  if (bytes.length > THUMB_MAX) return null
  const type = (res.headers.get('content-type')?.split(';')[0] || 'image/png').trim().toLowerCase()
  if (!/^image\/[a-z0-9.+-]+$/.test(type)) return null
  // SVG can carry script; show it as a picture only (data: images never run script).
  return `data:${type};base64,${bytes.toString('base64')}`
}

export async function saveFile(
  projectId: string,
  dir: string,
  bucket: string,
  key: string,
  to: string,
  fetchImpl: Fetch = fetch
): Promise<void> {
  const ctx = await ready(projectId, dir, fetchImpl)
  await knownBucket(ctx, bucket)
  const res = await download(ctx, bucket, key, fetchImpl)
  await writeFile(to, Buffer.from(await res.arrayBuffer()))
}

export async function uploadFile(
  projectId: string,
  dir: string,
  bucket: string,
  file: { name: string; type: string; data: Uint8Array },
  fetchImpl: Fetch = fetch
): Promise<void> {
  const ctx = await ready(projectId, dir, fetchImpl)
  await knownBucket(ctx, bucket)
  const type = file.type || 'application/octet-stream'
  const link = await ctx.api.presign(ctx.branch, bucket, file.name, 'upload', type)
  const res = await fetchImpl(link.url, {
    method: link.method || 'PUT',
    headers: { 'Content-Type': type, ...link.headers },
    body: Uint8Array.from(file.data)
  })
  if (!res.ok) throw new Error(`Neon storage didn't take the file (${res.status}).`)
}

export async function deleteFile(
  projectId: string,
  dir: string,
  bucket: string,
  key: string,
  fetchImpl?: Fetch
): Promise<void> {
  const ctx = await ready(projectId, dir, fetchImpl)
  await knownBucket(ctx, bucket)
  await ctx.api.deleteObject(ctx.branch, bucket, key)
}
