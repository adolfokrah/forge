# Forge Cloud

The small server behind Forge's hosting (and, later, domains). It runs on
Cloudflare Workers in the **forge-sites** Cloudflare account and holds the keys
the desktop app must never contain.

## Publishing a site

1. The app sends the site's file list (path, hash, size) to `POST /v1/sites/:name/deploy/start`.
   Forge Cloud asks Cloudflare for an upload session and returns a one-hour upload token.
2. The app uploads the files straight to Cloudflare with that token.
3. The app calls `POST /v1/sites/:name/deploy/finish`; Forge Cloud creates the site's Worker
   and turns on `https://<name>.forge-live.workers.dev`.

Callers are identified by their GitHub sign-in (the token Forge already holds); each site name
belongs to the GitHub account that published it first.

## Setup

From the repo root:

```bash
pnpm install
cd apps/cloud
npx wrangler kv namespace create SITES    # once; the id is already in wrangler.jsonc
npx wrangler secret put CF_API_TOKEN       # Cloudflare token: Account > Workers Scripts > Edit (forge-sites only)
npx wrangler secret put GITHUB_CLIENT_SECRET  # optional: a client secret of the Forge Desktop GitHub App, so only its sign-ins count
cd ../..
pnpm cloud:deploy
```
