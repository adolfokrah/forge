---
name: forge-sentry
description: Use when the person wants error tracking or monitoring on their site, asks about errors, crashes or what broke on the live site, wants to fix a Sentry issue, or mentions Sentry, in a project with the Sentry connector.
---

# Errors on the live site with Sentry

Forge connected Sentry as an MCP server named `sentry` (tools appear as `mcp__sentry__…`). Two jobs: **add Sentry to the site** so it reports errors, and **read those errors and fix them**.

## Adding Sentry to the site

1. **Find or create the project.** `find_organizations`, then `find_projects`. If there's no project for this site, ask once before creating one (`create_project`, platform matching the site). Get its DSN with `find_dsns`.
2. **Save the DSN** as `VITE_SENTRY_DSN` in `.env.local` (or ask the person to paste it in Connectors → Sentry). The DSN is public by design: it only lets the site send errors in, so it's fine in the browser.
3. **Install the SDK for the site's framework** (check `package.json`):
   - Vite + React: `@sentry/react`. Call `Sentry.init` in the entry file before rendering, wrap the app in `Sentry.ErrorBoundary` with a friendly fallback.
   - TanStack Start: `@sentry/tanstackstart-react` for the browser and server.
   - Server code on Cloudflare Workers (Hono, a Worker `fetch`): `@sentry/cloudflare`, wrapping the handler with `Sentry.withSentry`. Read the DSN on the server from `serverEnv('VITE_SENTRY_DSN')` or a plain `SENTRY_DSN`.
   - Look up the current setup for the exact package and version first (use Context7 if it's added); Sentry's APIs change between majors.
4. **Settings:** `environment` set to `production` only on the published site (development otherwise), `release` set to the site's version if there is one, `tracesSampleRate: 0.1` (not 1.0, which uses up the free plan), and `sendDefaultPii: false`. Don't turn on Session Replay unless the person asks; it records what visitors do.
5. Add a way to check it: a hidden test button or a `/sentry-test` route is fine while testing; remove it afterwards. Tell the person errors appear in Sentry once the site is published.
6. Source maps: leave them out unless the person asks. Uploading them needs a Sentry auth token, which is a server secret (`SENTRY_AUTH_TOKEN`, never `VITE_`), only used at build time.

## Reading errors and fixing them

1. `search_issues` (newest or most frequent first, for this site's project and the `production` environment), then `get_issue_details` and `get_event_stacktrace` for the one to fix. Breadcrumbs (`get_issue_breadcrumbs`) show what the visitor did before it broke.
2. Find the code from the stack trace, reproduce it in the preview if you can, fix the cause (not just the symptom), and say in plain words what visitors were seeing and what changed.
3. After the fix is published, offer to resolve the issue. Changing an issue (resolve, assign, comment) is visible to the team; do it only when the person agrees. In Always ask, Forge shows a card first.
4. "What broke since I published?": compare issues first seen after the last publish (`search_issues` with a time range), and list them briefly with how many visitors each affected.

## Never

- Never put a Sentry auth token in a `VITE_` variable or browser code.
- Never send passwords, payment details, tokens or form contents to Sentry. Scrub them in `beforeSend` if the site handles them.
- Never resolve, delete or mute issues the person didn't ask about.
- Don't ask the person for a Sentry token in the chat. If the tools fail with a sign-in error, say "Sentry needs to be connected again" and put `[connect:sentry]` on its own line.
