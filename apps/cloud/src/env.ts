import type { Hono } from 'hono'
import type { AlertEnv } from './alerts'
import type { RateLimiter } from './rate-limit'

export interface Env extends AlertEnv {
  SITES: KVNamespace
  /** Who holds each site name (name-lock.ts). */
  NAMES: DurableObjectNamespace
  /** What each owner holds: site slots and a short lock (owner-gate.ts). */
  OWNERS: DurableObjectNamespace
  /** Per-network limits (rate-limit.ts): sign-in checks, and the public counters. */
  SIGNIN_LIMIT?: RateLimiter
  COUNT_LIMIT?: RateLimiter
  VISIT_SALT: string
  ACCOUNT_ID: string
  SUBDOMAIN: string
  CF_API_TOKEN: string
  STRIPE_SECRET_KEY: string
  /** Customer domains (Cloudflare for SaaS): our zone, and what customers point a CNAME at. */
  SAAS_ZONE_ID?: string
  SAAS_TARGET?: string
  /** The domain free sites live under (<name>.forge-app.site). Unset: workers.dev only. */
  SITES_DOMAIN?: string
  /**
   * Optional: a client secret of the Forge Desktop GitHub App. When set, a sign-in counts
   * only if GitHub confirms the token was issued to that app (not to another app the
   * person uses). Without it, only the token's kind is checked.
   */
  GITHUB_CLIENT_SECRET?: string
  /** Download counts (download-stats.ts). */
  FORGE_DOWNLOADS?: AnalyticsEngineDataset
  /** GitHub ids (comma-separated) of Forge's admins, who may see the download and usage counts. */
  ADMIN_GITHUB_IDS?: string
  /** Anonymous daily heartbeats from installed copies (usage-stats.ts). */
  FORGE_USAGE?: AnalyticsEngineDataset
  /** Update-feed checks from installed copies of any version (admin stats). */
  FORGE_UPDATE_CHECKS?: AnalyticsEngineDataset
}

/** The signed-in caller, from their GitHub sign-in. */
export interface User {
  id: number
  login: string
}

/** Hono's bindings and per-request variables for Forge Cloud. */
export type AppEnv = { Bindings: Env; Variables: { user: User } }

/** The Forge Cloud app that route modules register their routes on. */
export type App = Hono<AppEnv>
