---
name: forge-posthog
description: Use when the person wants analytics, funnels, feature flags, A/B tests, session replays or surveys on their site, asks how visitors use the site or where they drop off, or mentions PostHog, in a project with the PostHog connector.
---

# Analytics, flags and experiments with PostHog

Forge connected PostHog as an MCP server named `posthog` (tools appear as `mcp__posthog__…`). Two jobs: **add PostHog to the site** so it records what visitors do, and **read the results** (and run flags and experiments) to improve the site.

## Adding PostHog to the site

1. **Find the project.** `projects-get` (and `switch-project` if the person has several). The project API key (`phc_…`) is in the project (`project-get`); the host is `https://us.i.posthog.com` for the US cloud or `https://eu.i.posthog.com` for the EU cloud.
2. **Save them** as `VITE_POSTHOG_KEY` and `VITE_POSTHOG_HOST` in `.env.local` (or ask the person to paste them in Connectors → PostHog). The project key is public by design: it only lets the site send events in, so it's fine in the browser.
3. **Install `posthog-js`** and initialise it once in the entry file: `posthog.init(import.meta.env.VITE_POSTHOG_KEY, { api_host: import.meta.env.VITE_POSTHOG_HOST, person_profiles: 'identified_only', capture_pageview: 'history_change' })`. For React use `PostHogProvider` from `posthog-js/react`. Check the current API first (use Context7 if it's added); it changes between versions.
4. **Pageviews and clicks** come from autocapture. Add named events only for what matters: `signed_up`, `checkout_started`, `purchase_completed` (with plan or amount, never card details).
5. **Sign-in (Neon Auth):** after a person signs in, call `posthog.identify(user.id, { email })` only if the site's privacy text allows it; call `posthog.reset()` on sign-out.
6. **Server code** (Workers, Hono): use `posthog-node` with the same project key for server events, and `await posthog.shutdown()` (or `ctx.waitUntil`) so events are sent before the response ends.
7. Respect privacy: no passwords, payment details or form contents in events. Session replay masks inputs by default; keep it that way. If the site needs a cookie banner, start PostHog with `opt_out_capturing_by_default` until the visitor agrees.

## Flags and experiments

- **Feature flag:** create it in PostHog (`create-feature-flag`, asks first), then gate the code with `posthog.isFeatureEnabled('key')` or `useFeatureFlagEnabled('key')`. Make the "off" path the current site, so nothing breaks if PostHog doesn't load.
- **A/B test:** `experiment-create` (asks first) with a clear goal metric, then `useFeatureFlagVariantKey('key')` in the code. Don't call a winner early: check `experiment-results-get` and `experiment-calculate-running-time`, and say plainly whether the result is significant yet.
- Rolling a flag out to everyone, ending or shipping an experiment changes what visitors see: only when the person asks. In Always ask, Forge shows a card first.

## Reading the results

- Trends, funnels, retention, paths: `query-trends`, `query-funnel`, `query-retention`, `query-paths`. Web stats: `query-web-overview`, `query-web-stats`, `query-web-vitals`. Anything else: `execute-sql` (read-only HogQL).
- Answer in plain words with the numbers and the time range ("Last 7 days: 1,240 visitors, 3.1% signed up; most drop off on the pricing page"), then suggest one concrete change to the site.
- Errors and replays: `query-error-tracking-issues-list`, `query-session-recordings-list`, to see what went wrong for real visitors before fixing it.

## Never

- Never put a personal API key (`phx_…`) in a `VITE_` variable or browser code; the site only needs the public `phc_` key.
- Never send personal data the person didn't agree to track.
- Never delete flags, experiments, insights or people data, or change ones the person didn't ask about.
- Don't ask the person for a PostHog key in the chat. If the tools fail with a sign-in error, say "PostHog needs to be connected again" and put `[connect:posthog]` on its own line.
