// Who is calling: their GitHub sign-in.

import type { MiddlewareHandler } from 'hono'
import { rememberEmail } from './alerts'
import { HttpError } from './cf'
import type { AppEnv, Env, User } from './env'
import { sha256 } from './hash'
import { networkOf, within } from './rate-limit'

/** The Forge Desktop GitHub App, which signs people in (apps/desktop/src/main/services/github/auth.ts). */
const GITHUB_CLIENT_ID = 'Iv23lifZhnNgATyt20Pj'

/** True when GitHub confirms the token belongs to the Forge Desktop app. */
async function issuedToForge(env: Env, token: string): Promise<boolean> {
  const res = await fetch(`https://api.github.com/applications/${GITHUB_CLIENT_ID}/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${GITHUB_CLIENT_ID}:${env.GITHUB_CLIENT_SECRET}`)}`,
      'User-Agent': 'forge-cloud',
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ access_token: token })
  })
  if (res.status === 404 || res.status === 422) return false
  if (!res.ok) throw new HttpError(502, 'GitHub is unavailable right now. Try again in a minute.')
  const body = (await res.json()) as { app?: { client_id?: string } }
  return body.app?.client_id === GITHUB_CLIENT_ID
}

/** Middleware: lets the request through only with a Forge GitHub sign-in, and sets `user`. */
export const requireGitHubUser: MiddlewareHandler<AppEnv> = async (c, next) => {
  const token = c.req.header('Authorization')?.match(/^Bearer\s+(\S+)$/)?.[1]
  if (!token) throw new HttpError(401, 'Connect GitHub in Forge to publish.')
  // Forge signs in through its GitHub App, whose tokens for a person start with ghu_.
  // Personal access tokens and other kinds of app tokens are refused.
  if (!token.startsWith('ghu_')) throw new HttpError(401, 'Connect GitHub in Forge to publish.')
  // Remember who a token belongs to for 5 minutes, keyed by its hash (never the token itself).
  const key = `gh:${await sha256(token)}`
  let user = (await c.env.SITES.get<User>(key, 'json')) ?? null
  if (!user) {
    // Without the app's secret Forge can't tell its own sign-ins from any other GitHub app's,
    // so it refuses rather than trusting every ghu_ token.
    if (!c.env.GITHUB_CLIENT_SECRET)
      throw new HttpError(
        503,
        'Forge hosting isn’t set up to check sign-ins right now. Try again later.'
      )
    // Each sign-in Forge doesn't know yet costs a call to GitHub from the app's own hourly
    // allowance: made-up tokens from one network must not use it up for everyone.
    if (!(await within(c.env.SIGNIN_LIMIT, networkOf(c.req.raw))))
      throw new HttpError(429, 'Too many sign-ins from this network. Try again in a minute.')
    if (!(await issuedToForge(c.env, token)))
      throw new HttpError(401, 'Your GitHub sign-in expired. Connect GitHub again in Forge.')
    const res = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${token}`,
        'User-Agent': 'forge-cloud',
        Accept: 'application/vnd.github+json'
      }
    })
    if (!res.ok)
      throw new HttpError(401, 'Your GitHub sign-in expired. Connect GitHub again in Forge.')
    const u = (await res.json()) as { id: number; login: string; email?: string | null }
    user = { id: u.id, login: u.login }
    // For usage emails, if they show one on GitHub (Pro customers' Stripe address comes first).
    c.executionCtx.waitUntil(rememberEmail(c.env, u.id, u.email ?? null).catch(() => undefined))
    await c.env.SITES.put(key, JSON.stringify(user), { expirationTtl: 300 })
  }
  c.set('user', user)
  await next()
}
