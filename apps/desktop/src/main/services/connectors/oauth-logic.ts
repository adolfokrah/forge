import { createHash, randomBytes } from 'crypto'

// The pure parts of the MCP sign-in (OAuth 2.1): checking addresses and metadata,
// PKCE, choosing scopes and reading token answers. No network, no storage.

/** What an MCP server says about where to sign in (RFC 9728). */
export interface ResourceMeta {
  resource: string
  authorizationServer: string
  scopes: string[]
}

/** What a sign-in server says about itself (RFC 8414). */
export interface ServerMeta {
  issuer: string
  /** RFC 9207: the service names itself in the sign-in answer. */
  issInResponse: boolean
  authorizationEndpoint: string
  tokenEndpoint: string
  registrationEndpoint?: string
  revocationEndpoint?: string
  scopes: string[]
}

/** What Forge keeps per connector (encrypted). */
export interface OAuthState {
  clientId: string
  clientSecret?: string
  tokenEndpoint: string
  revocationEndpoint?: string
  resource: string
  accessToken: string
  refreshToken?: string
  /** Epoch ms; absent when the service doesn't say. */
  expiresAt?: number
  /** Who connected, for the Connectors tab (from the id_token when there is one). */
  account?: string
}

/** The string items of a JSON value that should be a list of strings. */
export const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []

/** A service address, refused unless it is https (or http on this computer). */
export function https(u: unknown, what: string): string {
  if (typeof u !== 'string') throw new Error(`The service didn't say where its ${what} is.`)
  const url = new URL(u)
  const local = url.hostname === '127.0.0.1' || url.hostname === 'localhost'
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))
    throw new Error(`The service's ${what} isn't a secure (https) address.`)
  return url.href
}

/**
 * RFC 9728: the metadata must be for this MCP server (same origin, and its path at or
 * above the server's), so a token is never asked for, or sent to, another service.
 */
export function checkResource(resource: unknown, mcpUrl: string): string {
  if (resource === undefined) return mcpUrl
  const want = new URL(mcpUrl)
  let got: URL | null
  try {
    got = typeof resource === 'string' ? new URL(resource) : null
  } catch {
    got = null
  }
  const path = (u: URL): string => u.pathname.replace(/\/$/, '')
  if (
    !got ||
    got.origin !== want.origin ||
    !(path(want) === path(got) || path(want).startsWith(path(got) + '/'))
  )
    throw new Error("The service's sign-in details are for a different address, so Forge stopped.")
  return got.href
}

/** True when two issuer addresses are the same, ignoring a trailing slash. */
export const sameIssuer = (a: string, b: string): boolean =>
  a.replace(/\/$/, '') === b.replace(/\/$/, '')

/** URL-safe base64, as OAuth uses it. */
export const b64url = (b: Buffer): string => b.toString('base64url')

/** PKCE (RFC 7636) with S256. */
export function pkce(): { verifier: string; challenge: string } {
  const verifier = b64url(randomBytes(32))
  return { verifier, challenge: b64url(createHash('sha256').update(verifier).digest()) }
}

/**
 * The scopes to ask for: what the resource lists (or only the connector's own list, when it
 * names one, limited to what the service offers), plus offline access and who you are.
 */
export function scopesFor(resource: ResourceMeta, server: ServerMeta, only?: string[]): string[] {
  const offered = new Set([...resource.scopes, ...server.scopes])
  const want = new Set(
    only?.length
      ? only.filter((s) => !offered.size || offered.has(s))
      : resource.scopes.length
        ? resource.scopes
        : server.scopes.filter((s) => s.startsWith('mcp'))
  )
  for (const s of ['offline_access', 'openid', 'email']) if (server.scopes.includes(s)) want.add(s)
  return [...want]
}

/** The account name in an id_token, for display only (not trusted for anything else). */
export function accountFromIdToken(idToken: unknown): string | undefined {
  if (typeof idToken !== 'string') return undefined
  try {
    const claims = JSON.parse(
      Buffer.from(idToken.split('.')[1] ?? '', 'base64url').toString()
    ) as Record<string, unknown>
    const v = claims.email ?? claims.name ?? claims.preferred_username
    return typeof v === 'string' ? v.slice(0, 200) : undefined
  } catch {
    return undefined
  }
}

/** The connector's saved state with a token answer applied. */
export function applyTokens(
  prev: Omit<OAuthState, 'accessToken'> & { accessToken?: string },
  t: Record<string, unknown>,
  now = Date.now()
): OAuthState {
  return {
    ...prev,
    accessToken: t.access_token as string,
    refreshToken: typeof t.refresh_token === 'string' ? t.refresh_token : prev.refreshToken,
    expiresAt: typeof t.expires_in === 'number' ? now + t.expires_in * 1000 : undefined,
    account: accountFromIdToken(t.id_token) ?? prev.account
  }
}

/** True when the access token is missing or ends within a minute. */
export const isExpired = (s: OAuthState, now = Date.now()): boolean =>
  !!s.expiresAt && s.expiresAt - now < 60_000
