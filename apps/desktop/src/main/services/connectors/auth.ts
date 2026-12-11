import { randomBytes } from 'crypto'
import type { AuthStatus } from '@shared/models'
import { readEnv, writeEnv } from '../settings/project-settings'
import { NeonApiError, type Fetch } from './neon-api'
import { accountToken } from './account-tokens'
import { addedIds } from './project-connectors'
import { context } from './neon-branch'
import { neonHost } from './storage-logic'

// Sign-in for the site's visitors: Neon Auth (Managed Better Auth) on the project's Neon
// branch. Forge switches it on with the person's Neon API key (Keychain) and gives the site
// only its Auth URL and a cookie secret. Accounts live in the same database (neon_auth).

/** What the site gets in .env.local. Only the cookie secret is secret. */
export const AUTH_ENV = {
  baseUrl: 'NEON_AUTH_BASE_URL',
  jwksUrl: 'NEON_AUTH_JWKS_URL',
  cookieSecret: 'NEON_AUTH_COOKIE_SECRET',
  publicUrl: 'VITE_NEON_AUTH_URL'
} as const

/** Signs the site's session cookies: 32 random bytes, 43 characters. */
export const cookieSecret = (): string => randomBytes(32).toString('base64url')

const has = (env: { key: string; value: string }[], key: string): boolean =>
  env.some((v) => v.key === key && !!v.value)

const isSetUp = (env: { key: string; value: string }[]): boolean =>
  has(env, AUTH_ENV.baseUrl) && has(env, AUTH_ENV.cookieSecret)

/** Neon Auth runs on AWS only; Azure-hosted Neon projects can't switch it on. */
export const authRegion = (host: string): boolean => /\.aws\.neon\.tech$/.test(host)

/** Where sign-in stands for a project. Asks Neon nothing when the database address hasn't changed. */
export async function authStatus(
  projectId: string,
  dir: string,
  fetchImpl?: Fetch
): Promise<AuthStatus> {
  if (!addedIds(projectId).includes('neon')) return { state: 'off' }
  if (!accountToken('neon')) return { state: 'no-account' }
  const env = await readEnv(dir)
  const host = neonHost(env.find((v) => v.key === 'DATABASE_URL')?.value)
  if (!host) return { state: 'no-database' }
  if (!isSetUp(env) && !authRegion(host)) return { state: 'unavailable' }
  // Quick when the address is the one Forge set up; says so when it moved to another project.
  const found = await context(projectId, dir, fetchImpl)
  if (!found.ok) return found.status
  return isSetUp(env) ? { state: 'ready' } : { state: 'not-set-up' }
}

/**
 * Switches on Neon Auth for the site's branch (or reuses it when it's already on) and writes
 * the site's settings. Safe to call again. The Neon API key is never written.
 */
export async function setUpAuth(
  projectId: string,
  dir: string,
  fetchImpl?: Fetch
): Promise<AuthStatus> {
  const found = await context(projectId, dir, fetchImpl)
  if (!found.ok) return found.status
  const { api, branch, env } = found.ctx
  if (isSetUp(env)) return { state: 'ready' }
  const host = neonHost(env.find((v) => v.key === 'DATABASE_URL')?.value)
  if (host && !authRegion(host)) return { state: 'unavailable' }

  let config = await api.auth(branch)
  if (!config)
    config = await api.enableAuth(branch).catch(async (e) => {
      // Switched on meanwhile (another reply, or the Neon Console): read it instead.
      const now = e instanceof NeonApiError ? await api.auth(branch).catch(() => null) : null
      if (now) return now
      throw e
    })

  const set = (k: string, v: string): void => {
    const i = env.findIndex((e) => e.key === k)
    if (i >= 0) env[i] = { ...env[i], value: v }
    else env.push({ key: k, value: v })
  }
  set(AUTH_ENV.baseUrl, config.baseUrl)
  set(AUTH_ENV.publicUrl, config.baseUrl)
  if (config.jwksUrl) set(AUTH_ENV.jwksUrl, config.jwksUrl)
  if (!has(env, AUTH_ENV.cookieSecret)) set(AUTH_ENV.cookieSecret, cookieSecret())
  await writeEnv(dir, env)
  return { state: 'ready' }
}

/** People asking for accounts in so many words. */
const ACCOUNTS =
  /\b(sign[- ]?(in|up|out)|log[- ]?(in|out)|login|logout|(user|customer|member) accounts?|create an account|my account|members?[- ]only|member area|membership|register|registration|passwords?|auth(entication)?)\b/i

/** True when a message asks for sign-in or user accounts. */
export const wantsAccounts = (text: string): boolean => ACCOUNTS.test(text)

/**
 * Before an AI reply that asks for accounts: switch sign-in on first, so the AI builds on
 * Neon Auth instead of reaching for another provider. Quick when it's already set up.
 */
export async function ensureAuth(projectId: string, dir: string, text: string): Promise<void> {
  if (!wantsAccounts(text) || !addedIds(projectId).includes('neon') || !accountToken('neon')) return
  const env = await readEnv(dir)
  if (isSetUp(env) || !neonHost(env.find((v) => v.key === 'DATABASE_URL')?.value)) return
  await Promise.race([
    setUpAuth(projectId, dir),
    new Promise((resolve) => setTimeout(resolve, 15_000))
  ])
}

/** Removes one person's account from the site (Neon Auth API). */
export async function deleteAuthUser(
  projectId: string,
  dir: string,
  userId: string,
  fetchImpl?: Fetch
): Promise<void> {
  const found = await context(projectId, dir, fetchImpl)
  if (!found.ok)
    throw new Error(
      found.status.state === 'moved'
        ? 'This site’s database now points at a different Neon project. Choose it in the Neon tab first.'
        : 'Sign-in isn’t set up for this site.'
    )
  await found.ctx.api.deleteAuthUser(found.ctx.branch, userId)
}
