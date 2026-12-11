import { writeFile } from 'fs/promises'
import type { StorageList } from '@shared/models'
import type { Fetch } from './neon-api'
import { context, type Context } from './neon-branch'
import { matchesSearch } from './storage-logic'

// The Neon tab's Storage section: listing, previewing, saving, uploading and deleting files.

/** Images the Storage section shows as thumbnails, up to this size. */
const THUMB_MAX = 2 * 1024 * 1024
const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg)$/i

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

/** Downloads a stored file to a path on this Mac. */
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

/** Uploads a file into a bucket through a short-lived link. */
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

/** Deletes a file from a bucket. */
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
