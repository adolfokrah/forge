---
name: forge-neon-storage
description: Use whenever the site needs photos or files in a project with the Neon connector - image and file uploads, avatars, product photos, documents, downloads, galleries. Covers Neon file storage (S3-compatible buckets) with the NEON_STORAGE_* settings Forge provides, presigned uploads and downloads from server code on Cloudflare Workers, and keeping file keys in the database.
---

# Files in Neon storage (Forge projects)

The person is not a developer. Photos and files go in Neon file storage, next to the site's database. Never use another provider (UploadThing, Cloudinary, S3, R2, Firebase) unless the person names one.

In a `tanstack-router` app, mint presigned upload/download URLs in a Neon Function (the storage keys stay there); the browser uploads and downloads with the URL. Start projects sign them in server functions.

## What Forge already set up

Forge creates the storage the first time the site has a Neon database, and writes these to `.env.local` (never committed):

| Setting | What it is | Where it may be used |
|---|---|---|
| `NEON_STORAGE_URL` | The branch's storage address | server code |
| `NEON_STORAGE_REGION` | Its region, e.g. `us-east-2` | server code |
| `NEON_STORAGE_KEY_ID` / `NEON_STORAGE_SECRET` | A key that can only read and write this site's files | server code only, never `src/` or `VITE_` |
| `NEON_STORAGE_BUCKET` | Private bucket: only the site can read it (uploads by people, documents) | server code |
| `NEON_STORAGE_PUBLIC_BUCKET` | Public bucket: anyone can read files by address (product photos, blog images) | server code |
| `VITE_NEON_STORAGE_PUBLIC_URL` | `NEON_STORAGE_URL/<public bucket>`, the base address of public files | browser code |

If `NEON_STORAGE_URL` is missing, storage isn't available for this site (Forge's note says why). Say so in one plain sentence and stop; don't fake uploads with browser storage.

Don't run the `neon` CLI, `neon deploy` or `neon env pull`, and don't create `neon.ts`: Forge handles setup. Never put the Neon API key in the project. The `AWS_*` names in Neon's own docs are the same settings under other names; in Forge projects always use `NEON_STORAGE_*`.

## Server helper (Cloudflare Workers)

Install `aws4fetch` (small, works on Workers). Neon storage needs path-style addresses (`<storage address>/<bucket>/<key>`) and SigV4 signing with service `s3`.

```ts
// src/lib/storage.ts  (server code only; see forge-server)
import { AwsClient } from 'aws4fetch'
import { serverEnv } from '@/lib/env'

const s3 = () =>
  new AwsClient({
    accessKeyId: serverEnv('NEON_STORAGE_KEY_ID'),
    secretAccessKey: serverEnv('NEON_STORAGE_SECRET'),
    region: serverEnv('NEON_STORAGE_REGION'),
    service: 's3'
  })

export const buckets = {
  private: () => serverEnv('NEON_STORAGE_BUCKET'),
  public: () => serverEnv('NEON_STORAGE_PUBLIC_BUCKET')
}

const address = (bucket: string, key: string) =>
  `${serverEnv('NEON_STORAGE_URL')}/${bucket}/${key.split('/').map(encodeURIComponent).join('/')}`

/** A link the browser can PUT one file to, for 10 minutes. */
export async function uploadUrl(bucket: string, key: string, contentType: string) {
  const url = new URL(address(bucket, key))
  url.searchParams.set('X-Amz-Expires', '600')
  const req = new Request(url, { method: 'PUT', headers: { 'Content-Type': contentType } })
  return (await s3().sign(req, { aws: { signQuery: true } })).url
}

/** A link to read one private file, for 10 minutes. */
export async function downloadUrl(bucket: string, key: string) {
  const url = new URL(address(bucket, key))
  url.searchParams.set('X-Amz-Expires', '600')
  return (await s3().sign(new Request(url), { aws: { signQuery: true } })).url
}

export async function removeFile(bucket: string, key: string) {
  const res = await s3().fetch(address(bucket, key), { method: 'DELETE' })
  if (!res.ok && res.status !== 404) throw new Error('Could not delete the file.')
}
```

## Uploading

1. The browser asks a server function for an upload link, sending the file's name, type and size.
2. The server checks who is asking (Neon Auth, see neon-auth) and what: allowed types (e.g. `image/jpeg`, `image/png`, `image/webp` for photos), a size limit (e.g. 10 MB for photos), then makes a fresh key: `uploads/<user id or "public">/<random uuid>.<ext>`. Never use the file's own name as the key.
3. The browser `PUT`s the file to the link with the same `Content-Type`, showing progress and a friendly error.
4. The browser tells the server it's done; the server saves the **key** (not the address) in a database row (forge-neon), e.g. `products.photo_key`.

Public pictures (product photos, blog images) go in the public bucket and are shown with `${import.meta.env.VITE_NEON_STORAGE_PUBLIC_URL}/${key}`. Anything personal (IDs, invoices, private uploads) goes in the private bucket and is shown through `downloadUrl()` from server code, only to people allowed to see it.

When a row is deleted, delete its file too. Write each new version of a picture to a new key instead of overwriting, so browsers never show an old copy.

If the browser's `PUT` fails with a CORS error, the bucket needs a CORS rule allowing the site's address (S3 `PutBucketCors`, sent with the same signed client).

## In your summary

Say what can be uploaded, who can see it and the size limit, in plain words ("Shop owners can add up to 10 product photos; everyone can see them"). Never mention buckets, keys, S3 or presigned links. Forge's Neon tab shows the person their files.

Neon storage docs, for anything not covered: https://neon.com/docs/storage/overview.md
