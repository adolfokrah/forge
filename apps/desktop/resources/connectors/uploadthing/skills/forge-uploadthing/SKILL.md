---
name: forge-uploadthing
description: Use when the site needs people to upload files or images (profile photos, product images, documents, galleries) in a project with the UploadThing connector. Covers the server route, upload buttons and dropzones, and saving file links.
---

# File uploads with UploadThing

UploadThing stores the files. It needs a small server route, because the upload token must never reach the browser.

## What is already set up

- `UPLOADTHING_TOKEN` is in `.env.local` (secret, server only, never `VITE_`).

## Server route (once per project)

The upload route runs on the site's server (see the forge-server skill).

1. Install `uploadthing` and `@uploadthing/react` (project's package manager).
2. `src/server/uploadthing.ts`:

```ts
import { createUploadthing, type FileRouter } from 'uploadthing/server'

const f = createUploadthing()

export const uploadRouter = {
  imageUploader: f({ image: { maxFileSize: '4MB', maxFileCount: 1 } })
    // .middleware(async ({ req }) => ({ userId })) when uploads need a signed-in user
    .onUploadComplete(async ({ file }) => ({ url: file.ufsUrl }))
} satisfies FileRouter

export type UploadRouter = typeof uploadRouter
```

3. TanStack Start (new Forge projects): `src/routes/api/uploadthing.ts`:

```ts
import { createFileRoute } from '@tanstack/react-router'
import { createRouteHandler } from 'uploadthing/server'
import { uploadRouter } from '@/server/uploadthing'
import { serverEnv } from '@/lib/env'

const handle = (request: Request) =>
  createRouteHandler({ router: uploadRouter, config: { token: serverEnv('UPLOADTHING_TOKEN') } })(
    request
  )

export const Route = createFileRoute('/api/uploadthing')({
  server: {
    handlers: { GET: ({ request }) => handle(request), POST: ({ request }) => handle(request) }
  }
})
```

Older Vite projects with a Hono `server/index.ts`: mount the same handler with `app.all('/uploadthing', (c) => handle(c.req.raw))` and read the token from `c.env.UPLOADTHING_TOKEN`.

Name routes by purpose (`productImage`, `avatar`, `document`) and set realistic limits: images 4MB, documents 16MB, at most what the feature needs.

## In the site

`src/lib/uploadthing.ts`:

```ts
import { generateUploadButton, generateUploadDropzone } from '@uploadthing/react'
import type { UploadRouter } from '@/server/uploadthing'

export const UploadButton = generateUploadButton<UploadRouter>({ url: '/api/uploadthing' })
export const UploadDropzone = generateUploadDropzone<UploadRouter>({ url: '/api/uploadthing' })
```

- Tailwind v4: add `@import "uploadthing/tw/v4";` and `@source "../node_modules/@uploadthing/react/dist";` to the main CSS file. Style the button and dropzone to match the site (forge-design); never leave the default look.
- Show progress, a preview of the uploaded image, and friendly errors ("That photo is over 4 MB").
- Save the returned URL with the record it belongs to (e.g. `products.image_url` in Neon, see forge-neon). Never only in component state.
- Restrict uploads to signed-in users when the site has sign-in (forge-sign-in): check the session in `.middleware()` and reject otherwise.

## In your summary

Say what can be uploaded, by whom and how big ("Shop owners can add up to 5 product photos, 4 MB each"). No technical words.

Reference: https://docs.uploadthing.com
