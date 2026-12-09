import { createHash, randomBytes } from 'crypto'
import { createServer, type Server } from 'http'
import type { AddressInfo } from 'net'
import { clearSecret, loadSecret, saveSecret } from '../../lib/secure-store'

// "Connect with Linear / Atlassian / Anedai": the standard MCP sign-in (OAuth 2.1).
// Forge reads the server's metadata (RFC 9728 protected resource, then RFC 8414 for its
// authorization server), registers itself (RFC 7591), and sends the person to the
// service in their browser with PKCE. The answer comes back to a one-off listener on
// 127.0.0.1. Tokens are kept in the Keychain and refreshed before an AI run; they never
// go into a project, a log or a command line.

type Fetch = typeof fetch

export interface ResourceMeta {
  resource: string
  authorizationServer: string
  scopes: string[]
}

export interface ServerMeta {
  issuer: string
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

const TIMEOUT_MS = 5 * 60_000
const ua = { 'User-Agent': 'Forge', Accept: 'application/json' }

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []

function https(u: unknown, what: string): string {
  if (typeof u !== 'string') throw new Error(`The service didn't say where its ${what} is.`)
  const url = new URL(u)
  const local = url.hostname === '127.0.0.1' || url.hostname === 'localhost'
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))
    throw new Error(`The service's ${what} isn't a secure (https) address.`)
  return url.href
}

async function json(f: Fetch, url: string): Promise<Record<string, unknown> | null> {
  const res = await f(url, { headers: ua }).catch(() => null)
  if (!res?.ok) return null
  return ((await res.json().catch(() => null)) as Record<string, unknown> | null) ?? null
}

/** RFC 9728: where the MCP server says to sign in. Path-specific first, then the origin. */
export async function resourceMeta(mcpUrl: string, f: Fetch = fetch): Promise<ResourceMeta> {
  const u = new URL(mcpUrl)
  const path = u.pathname.replace(/\/$/, '')
  const tries = [
    ...(path ? [`${u.origin}/.well-known/oauth-protected-resource${path}`] : []),
    `${u.origin}/.well-known/oauth-protected-resource`
  ]
  for (const t of tries) {
    const m = await json(f, t)
    const servers = strings(m?.authorization_servers)
    if (m && servers.length)
      return {
        resource: typeof m.resource === 'string' ? m.resource : mcpUrl,
        authorizationServer: https(servers[0], 'sign-in server'),
        scopes: strings(m.scopes_supported)
      }
  }
  // Older servers (MCP 2025-03-26) publish only authorization-server metadata at their origin.
  return { resource: mcpUrl, authorizationServer: u.origin, scopes: [] }
}

/** RFC 8414 (and OpenID discovery), trying the path-insertion and appended forms. */
export async function serverMeta(issuer: string, f: Fetch = fetch): Promise<ServerMeta> {
  const u = new URL(issuer)
  const path = u.pathname.replace(/\/$/, '')
  const tries = path
    ? [
        `${u.origin}/.well-known/oauth-authorization-server${path}`,
        `${u.origin}${path}/.well-known/oauth-authorization-server`,
        `${u.origin}/.well-known/openid-configuration${path}`,
        `${u.origin}${path}/.well-known/openid-configuration`
      ]
    : [
        `${u.origin}/.well-known/oauth-authorization-server`,
        `${u.origin}/.well-known/openid-configuration`
      ]
  for (const t of tries) {
    const m = await json(f, t)
    if (!m?.authorization_endpoint || !m.token_endpoint) continue
    const methods = strings(m.code_challenge_methods_supported)
    if (methods.length && !methods.includes('S256'))
      throw new Error("This service's sign-in doesn't support the secure (PKCE) flow Forge uses.")
    return {
      issuer: typeof m.issuer === 'string' ? m.issuer : issuer,
      authorizationEndpoint: https(m.authorization_endpoint, 'sign-in page'),
      tokenEndpoint: https(m.token_endpoint, 'token address'),
      registrationEndpoint:
        typeof m.registration_endpoint === 'string'
          ? https(m.registration_endpoint, 'registration address')
          : undefined,
      revocationEndpoint:
        typeof m.revocation_endpoint === 'string'
          ? https(m.revocation_endpoint, 'sign-out address')
          : undefined,
      scopes: strings(m.scopes_supported)
    }
  }
  throw new Error("Forge couldn't find how to sign in to this service.")
}

const b64url = (b: Buffer): string => b.toString('base64url')

/** PKCE (RFC 7636) with S256. */
export function pkce(): { verifier: string; challenge: string } {
  const verifier = b64url(randomBytes(32))
  return { verifier, challenge: b64url(createHash('sha256').update(verifier).digest()) }
}

/** The scopes to ask for: what the resource lists, plus offline access and who you are. */
export function scopesFor(resource: ResourceMeta, server: ServerMeta): string[] {
  const want = new Set(
    resource.scopes.length ? resource.scopes : server.scopes.filter((s) => s.startsWith('mcp'))
  )
  for (const s of ['offline_access', 'openid', 'email']) if (server.scopes.includes(s)) want.add(s)
  return [...want]
}

/** RFC 7591: Forge registers as a public client with this one-off loopback address. */
export async function register(
  server: ServerMeta,
  redirectUri: string,
  f: Fetch = fetch
): Promise<{ clientId: string; clientSecret?: string }> {
  if (!server.registrationEndpoint)
    throw new Error(
      "This service doesn't let apps register themselves, so Forge can't sign in to it yet."
    )
  const res = await f(server.registrationEndpoint, {
    method: 'POST',
    headers: { ...ua, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_name: 'Forge',
      // A desktop app (RFC 8252): servers then accept the http://127.0.0.1 loopback address.
      application_type: 'native',
      redirect_uris: [redirectUri],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none'
    })
  })
  const body = (await res.json().catch(() => null)) as Record<string, unknown> | null
  if (!res.ok || typeof body?.client_id !== 'string')
    throw new Error("The service didn't accept Forge's sign-in request. Try again in a minute.")
  return {
    clientId: body.client_id,
    clientSecret: typeof body.client_secret === 'string' ? body.client_secret : undefined
  }
}

/** Waits on 127.0.0.1 for the browser to come back with ?code=…&state=… (state must match). */
export function loopback(
  state: string,
  timeoutMs = TIMEOUT_MS
): Promise<{ redirectUri: string; code: Promise<string>; close: () => void }> {
  return new Promise((resolve, reject) => {
    let done!: (code: string) => void
    let fail!: (e: Error) => void
    const code = new Promise<string>((ok, no) => ((done = ok), (fail = no)))
    code.catch(() => undefined)
    const page = (title: string): string =>
      `<!doctype html><meta charset="utf-8"><title>Forge</title><body style="font:15px system-ui;padding:40px;background:#1e1e1e;color:#ddd"><h2 style="font-weight:500">${title}</h2><p>You can close this tab and go back to Forge.</p>`
    const srv: Server = createServer((req, res) => {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1')
      if (url.pathname !== '/callback') return void res.writeHead(404).end()
      const got = url.searchParams
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      if (got.get('state') !== state) {
        res.end(page('That sign-in link was not from Forge.'))
        return
      }
      const error = got.get('error')
      if (error) {
        res.end(page('Sign-in was cancelled.'))
        fail(
          new Error(
            error === 'access_denied' ? 'Sign-in was cancelled.' : `Sign-in failed (${error}).`
          )
        )
      } else if (got.get('code')) {
        res.end(page('Connected.'))
        done(got.get('code')!)
      } else res.end(page('Sign-in failed.'))
      close()
    })
    const timer = setTimeout(() => {
      fail(new Error('Sign-in took too long. Try again.'))
      close()
    }, timeoutMs)
    const close = (): void => {
      clearTimeout(timer)
      srv.close()
    }
    srv.on('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address() as AddressInfo
      resolve({ redirectUri: `http://127.0.0.1:${port}/callback`, code, close })
    })
  })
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

async function tokenRequest(
  f: Fetch,
  state: Pick<OAuthState, 'tokenEndpoint' | 'clientId' | 'clientSecret' | 'resource'>,
  params: Record<string, string>
): Promise<Record<string, unknown>> {
  const body = new URLSearchParams({
    ...params,
    client_id: state.clientId,
    resource: state.resource
  })
  const headers: Record<string, string> = {
    ...ua,
    'Content-Type': 'application/x-www-form-urlencoded'
  }
  if (state.clientSecret)
    headers.Authorization = `Basic ${Buffer.from(`${encodeURIComponent(state.clientId)}:${encodeURIComponent(state.clientSecret)}`).toString('base64')}`
  const res = await f(state.tokenEndpoint, { method: 'POST', headers, body })
  const out = (await res.json().catch(() => null)) as Record<string, unknown> | null
  if (!res.ok || typeof out?.access_token !== 'string') {
    const e = new Error('The service refused the sign-in. Connect again.')
    ;(e as Error & { status?: number }).status = res.status
    throw e
  }
  return out
}

function applyTokens(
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

/* ---------- storage ---------- */

const key = (id: string): string => `connector-oauth:${id}`

export function loadOAuth(id: string): OAuthState | null {
  const raw = loadSecret(key(id))
  if (!raw) return null
  try {
    return JSON.parse(raw) as OAuthState
  } catch {
    return null
  }
}

const saveOAuth = (id: string, s: OAuthState): void => saveSecret(key(id), JSON.stringify(s))

/* ---------- the flows ---------- */

/** Signs in with the person's browser and keeps the tokens. */
export async function connectOAuth(
  id: string,
  mcpUrl: string,
  openBrowser: (url: string) => Promise<void>,
  f: Fetch = fetch
): Promise<OAuthState> {
  const resource = await resourceMeta(mcpUrl, f)
  const server = await serverMeta(resource.authorizationServer, f)
  const state = b64url(randomBytes(24))
  const back = await loopback(state)
  try {
    const client = await register(server, back.redirectUri, f)
    const { verifier, challenge } = pkce()
    const auth = new URL(server.authorizationEndpoint)
    const q = auth.searchParams
    q.set('response_type', 'code')
    q.set('client_id', client.clientId)
    q.set('redirect_uri', back.redirectUri)
    q.set('state', state)
    q.set('code_challenge', challenge)
    q.set('code_challenge_method', 'S256')
    q.set('resource', resource.resource)
    const scope = scopesFor(resource, server)
    if (scope.length) q.set('scope', scope.join(' '))
    await openBrowser(auth.href)
    const code = await back.code
    const base = {
      clientId: client.clientId,
      clientSecret: client.clientSecret,
      tokenEndpoint: server.tokenEndpoint,
      revocationEndpoint: server.revocationEndpoint,
      resource: resource.resource
    }
    const t = await tokenRequest(f, base, {
      grant_type: 'authorization_code',
      code,
      redirect_uri: back.redirectUri,
      code_verifier: verifier
    })
    const saved = applyTokens(base, t)
    saveOAuth(id, saved)
    return saved
  } finally {
    back.close()
  }
}

/** True when the access token is missing or ends within a minute. */
export const isExpired = (s: OAuthState, now = Date.now()): boolean =>
  !!s.expiresAt && s.expiresAt - now < 60_000

/** A usable access token, refreshed first when it's about to end; null when sign-in is needed. */
export async function oauthToken(
  id: string,
  f: Fetch = fetch,
  now = Date.now()
): Promise<string | null> {
  const s = loadOAuth(id)
  if (!s) return null
  if (!isExpired(s, now)) return s.accessToken
  if (!s.refreshToken) return null
  try {
    const next = applyTokens(
      s,
      await tokenRequest(f, s, { grant_type: 'refresh_token', refresh_token: s.refreshToken }),
      now
    )
    saveOAuth(id, next)
    return next.accessToken
  } catch (e) {
    // A refused refresh means the person has to connect again; a network blip keeps the old state.
    const status = (e as { status?: number }).status
    if (status === 400 || status === 401) clearSecret(key(id))
    return null
  }
}

/** Signs out: tells the service when it can (RFC 7009), then forgets the tokens. */
export async function disconnectOAuth(id: string, f: Fetch = fetch): Promise<void> {
  const s = loadOAuth(id)
  clearSecret(key(id))
  if (!s?.revocationEndpoint) return
  for (const [token, hint] of [
    [s.refreshToken, 'refresh_token'],
    [s.accessToken, 'access_token']
  ] as const)
    if (token)
      await f(s.revocationEndpoint, {
        method: 'POST',
        headers: { ...ua, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ token, token_type_hint: hint, client_id: s.clientId })
      }).catch(() => undefined)
}
