import type { StorageStatus } from '@shared/models'
import { readEnv, writeEnv } from '../settings/project-settings'
import type { Fetch } from './neon-api'
import { context, pinned, type Context } from './neon-branch'
import { accountToken } from './account-tokens'
import { addedIds } from './project-connectors'
import { bucketNames, neonHost, STORAGE_ENV } from './storage-logic'

// Setting up Neon file storage for a site, and keeping it pointed at the right branch.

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
