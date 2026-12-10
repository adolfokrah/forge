---
name: forge-datadog-eu
description: Use when the person wants monitoring, real-user monitoring (RUM), browser logs or error tracking on their site, asks about errors, slow pages, logs, traces or alerts on the live site, or mentions Datadog, in a project with the Datadog (EU) connector.
---

# The live site with Datadog (EU)

Forge connected Datadog as an MCP server named `datadog-eu` (tools appear as `mcp__datadog-eu__…`). The account is on the **datadoghq.eu** site. Two jobs: **add Datadog to the site** so it reports what visitors see, and **read errors, logs and monitors and fix what broke**.

## Adding Datadog to the site

1. **Browser monitoring (RUM) and browser logs.** The person creates a browser application in Datadog (Digital Experience, then Manage Applications) and copies its **Application ID** and **client token** into Connectors, then Datadog (EU) (`VITE_DD_APPLICATION_ID`, `VITE_DD_CLIENT_TOKEN`). The client token starts with `pub` and is safe in the browser. Set `VITE_DD_SITE=datadoghq.eu` in `.env.local`.
2. **Install** `@datadog/browser-rum` (and `@datadog/browser-logs` if the person wants browser logs). Look up the current setup first (use Context7 if it's added); the init options change between majors.
3. **Init** once in the entry file, before rendering: `datadogRum.init({ applicationId, clientToken, site, service: '<site name>', env: 'production' only on the published site (development otherwise), sessionSampleRate: 100, sessionReplaySampleRate: 0, trackUserInteractions: true, defaultPrivacyLevel: 'mask-user-input' })`. Don't turn on Session Replay unless the person asks; it records what visitors do.
4. **Users.** After sign-in (Neon Auth), `datadogRum.setUser({ id })` with the user's id only: no email or name unless the person asks.
5. **Server code** (Hono or a Worker `fetch`) that should send logs: use the Datadog HTTP logs intake from server code with `DD_API_KEY` in `.env.local`. It's a server secret: never `VITE_`, never in browser code. Keep it optional; most sites only need RUM.
6. Tell the person data appears in Datadog once the site is published.

## Reading what broke and fixing it

1. Errors: `search_datadog_error_tracking_issues` (newest or most frequent, `env:production`, this site's `service`), then `get_datadog_error_tracking_issue`. Visitors' sessions: `search_datadog_rum_events`; slow pages and counts: `aggregate_rum_events`. Logs: `search_datadog_logs` (and `analyze_datadog_logs` for summaries, which asks first in Always ask). Server timings: `search_datadog_spans`, `get_datadog_trace`, `apm_investigate_errors`.
2. Find the code from the stack trace or the slow page, reproduce it in the preview if you can, fix the cause, and say in plain words what visitors saw and what changed.
3. "What broke since I published?": compare errors and log levels before and after the last publish time.
4. Monitors: `search_datadog_monitors` shows what's alerting. Creating a monitor, dashboard or notebook, or running a synthetic test, changes the person's Datadog: ask first (in Always ask, Forge shows a card).

## Never

- Never put `DD_API_KEY` or an application key in a `VITE_` variable or browser code; only the `pub…` client token belongs in the browser.
- Never send passwords, payment details, tokens or form contents to Datadog. Keep `defaultPrivacyLevel` masking input.
- Never delete or mute monitors, notebooks or dashboards the person didn't ask about.
- If the tools fail because MCP access is off, say a Datadog admin must turn on **MCP Access** in Organization Settings. If they fail with a sign-in error, say "Datadog needs to be connected again" and put `[connect:datadog-eu]` on its own line.
