---
name: forge-server
description: Use whenever a site needs code that runs on the server - saving or loading data with secrets, API endpoints, forms that email or charge, file uploads, webhooks, sign-in checks, calling services with secret keys. Explains Forge's standard backend (TanStack Start on Cloudflare Workers), its folder layout, secrets and how it is published.
---

# Forge's standard backend

A **TanStack Start** project can have a backend, and it always looks the same so it runs in the preview exactly as it will when published to Forge hosting (Cloudflare Workers).

## Which projects this applies to

An `astro` project (a plain website) has no server code: when it needs some, switch it to `tanstack-start` first (see the agent instructions), then follow this skill.

This skill is for `tanstack-start` projects (websites). A `tanstack-router` project is an **app**: it has no server functions, no `src/server/`, no `serverEnv`, and no secrets in the browser.

If an app needs accounts, a database, payments, email, file storage, webhooks or any other secret, give it a **Neon Functions** backend: follow the neon-functions skill (`neon.ts` with `functions`, `DATABASE_URL` injected by Neon, `neon deploy` for the URL). The app calls the function's public URL and passes a user token; the function authenticates the caller and holds every secret. If the person already has a backend or names one, use theirs instead. Never put a secret in `tanstack-router` browser code.

## A TanStack Start project's layout

```
src/
  routes/              pages (file-based routing)
    index.tsx          /
    about.tsx          /about
    api/               HTTP endpoints, one file per endpoint
      health.ts        GET /api/health
      contact.ts       POST /api/contact
  components/          UI pieces shared by pages
  server/              server functions, one file per area
    contact.ts         export const sendMessage = createServerFn(...)
    orders.ts
  lib/
    env.ts             serverEnv('NAME'): secrets for server code only
    db.ts              database client (Neon), server only
  styles.css
public/                static files (images, favicon)
wrangler.jsonc         how it runs on Cloudflare; never change "name" (Forge sets it)
.env.local             secrets and settings; never committed, never uploaded as a file
```

**Server functions** are the first choice: called from components like normal functions, always run on the server.

```ts
// src/server/contact.ts
import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { serverEnv } from '@/lib/env'

const Message = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  text: z.string().min(1).max(5000)
})

export const sendMessage = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => Message.parse(data))
  .handler(async ({ data }) => {
    const key = serverEnv('RESEND_API_KEY')
    // ...call the service with the secret key
    return { ok: true }
  })
```

```tsx
// in a component
import { sendMessage } from '@/server/contact'
await sendMessage({ data: { name, email, text } })
```

**API routes** (`src/routes/api/*.ts`) only when something outside the site calls in: webhooks, other apps, file-upload handlers that a library expects at a URL.

```ts
// src/routes/api/webhooks/cashiar.ts
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/webhooks/cashiar')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        /* verify signature, then act */ return new Response('ok')
      }
    }
  }
})
```

Load data for a page in its route `loader` by calling a server function, so the page renders on the server with its data.

## Secrets and settings

- Secrets live in `.env.local` without a `VITE_` prefix (Forge's Project settings, Secrets & keys, writes there). Read them only in server code with `serverEnv('NAME')` from `src/lib/env.ts` (or `env.NAME` from `cloudflare:workers`).
- `VITE_` values are compiled into the browser code and are public. Only public things go there (a publishable key, a public URL). Never a password, secret key or database URL with a password.
- When published, Forge sends the non-`VITE_` values to Cloudflare as encrypted secrets for that site. Nothing else is needed.
- Never import `src/server/*` or `src/lib/env.ts` logic into browser-only code paths except through server functions.

## Rules

- Validate every input with zod; return clear errors; never return stack traces or secrets.
- Webhooks: verify the provider's signature before trusting the body.
- Check the signed-in user on the server (Neon Auth: neon-auth) before doing anything on their behalf.
- Code runs on Cloudflare Workers with Node compatibility: use `fetch`, Web Crypto, and Workers-friendly libraries (Neon's serverless driver, not `pg`). No filesystem writes, no long-running processes, no native Node modules.
- Keep requests quick (well under a second of CPU); do heavy work in the browser or a service.
- Don't change `wrangler.jsonc`'s `name`, `main` or remove `nodejs_compat`.

## Older Forge projects (plain Vite + React, no TanStack Start)

Add a backend without changing the site: a Hono app served by the same Cloudflare Vite plugin.

1. Install `hono`, and as dev dependencies `@cloudflare/vite-plugin`, `wrangler` and `@cloudflare/workers-types`.
2. `server/index.ts`:

```ts
import { Hono } from 'hono'
const app = new Hono().basePath('/api')
app.get('/health', (c) => c.json({ ok: true }))
export default app
```

3. `wrangler.jsonc`:

```jsonc
{
  "name": "forge-site",
  "main": "./server/index.ts",
  "compatibility_date": "2025-09-02",
  "compatibility_flags": ["nodejs_compat"],
  "assets": { "not_found_handling": "single-page-application", "run_worker_first": ["/api/*"] }
}
```

4. Add `cloudflare()` from `@cloudflare/vite-plugin` to the Vite plugins, keeping the others. Secrets: `c.env.NAME` in Hono handlers.

## Projects opened from GitHub

Keep their stack. To publish on Forge hosting they need a Cloudflare Workers build. Only set this up when the person wants to publish (Forge's Publish says "Get this site ready to publish"), and say what you changed.

- **TanStack Start, React Router, Vite apps:** add `@cloudflare/vite-plugin` and a `wrangler.jsonc` (as above).
- **Astro, SvelteKit, Nuxt:** their Cloudflare adapter plus a `wrangler.jsonc` with `main` and `assets.directory`.
- **Next.js:** OpenNext.
  1. Run `npx @opennextjs/cloudflare migrate` (adds `@opennextjs/cloudflare`, `wrangler.jsonc`, `open-next.config.ts`).
  2. In `next.config.*`, turn off `cacheComponents` and `partialPrefetching` (set `cacheComponents: false`, remove `partialPrefetching`). With them on, pages hang on Cloudflare Workers (OpenNext issue #1518).
  3. `open-next.config.ts`:

```ts
import { defineCloudflareConfig } from '@opennextjs/cloudflare'
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache'

export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache })
```

4. In `wrangler.jsonc`, use `"compatibility_date": "2025-09-02"` and keep `nodejs_compat`. Keep the `ASSETS`, `IMAGES` and `WORKER_SELF_REFERENCE` bindings the migration adds; Forge connects them when publishing. Don't add other Cloudflare resources (KV, R2, D1, other Workers) on your own: Forge hosting doesn't provide them yet. If the person asks for one, use it, and tell them plainly that Forge's Publish can't host it yet, so they'd put the site online elsewhere.
5. Check it locally with `npx opennextjs-cloudflare build` and `npx wrangler dev`, open the home page, and fix anything that errors before telling the person it's ready.
6. Server secrets stay in `.env.local` (read with `process.env.NAME`); Forge sends them to Cloudflare when publishing.
