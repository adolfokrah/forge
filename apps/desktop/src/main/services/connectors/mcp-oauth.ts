import { randomBytes } from 'crypto'
import { register, resourceMeta, serverMeta, tokenRequest, ua, type Fetch } from './oauth-discovery'
import {
  applyTokens,
  b64url,
  isExpired,
  pkce,
  sameIssuer,
  scopesFor,
  type OAuthState
} from './oauth-logic'
import { loopback } from './oauth-loopback'
import { clearSecret } from '../../lib/secure-store'
import { key, loadOAuth, saveOAuth } from './oauth-store'

// "Connect with Linear / Atlassian / Anedai": the standard MCP sign-in (OAuth 2.1).
// Forge reads the server's metadata (RFC 9728 protected resource, then RFC 8414 for its
// authorization server), registers itself (RFC 7591), and sends the person to the
// service in their browser with PKCE. The answer comes back to a one-off listener on
// 127.0.0.1. Tokens are kept in the Keychain and refreshed before an AI run; they never
// go into a project, a log or a command line.

export type { ResourceMeta, ServerMeta, OAuthState } from './oauth-logic'
export type { Callback } from './oauth-loopback'
export { checkResource, pkce, scopesFor, accountFromIdToken, isExpired } from './oauth-logic'
export { resourceMeta, serverMeta, register } from './oauth-discovery'
export { loopback } from './oauth-loopback'
export { loadOAuth } from './oauth-store'

/* ---------- the flows ---------- */

/** Signs in with the person's browser and keeps the tokens. */
export async function connectOAuth(
  id: string,
  mcpUrl: string,
  openBrowser: (url: string) => Promise<void>,
  f: Fetch = fetch,
  /** The connector's own scope list (manifest `mcp.scopes`), if it limits them. */
  scopes?: string[]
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
    const scope = scopesFor(resource, server, scopes)
    if (scope.length) q.set('scope', scope.join(' '))
    await openBrowser(auth.href)
    const { code, iss } = await back.code
    // RFC 9207: the answer must come from the service Forge sent the person to.
    if ((iss !== null || server.issInResponse) && (iss === null || !sameIssuer(iss, server.issuer)))
      throw new Error('That sign-in answer came from a different service, so Forge ignored it.')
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
  // One refresh at a time per connector: refresh tokens are often single-use, so two runs
  // refreshing together would leave one with a refused token (and sign the person out).
  const running = refreshing.get(id)
  if (running) return running
  const next = refresh(id, s, f, now).finally(() => refreshing.delete(id))
  refreshing.set(id, next)
  return next
}

const refreshing = new Map<string, Promise<string | null>>()

async function refresh(id: string, s: OAuthState, f: Fetch, now: number): Promise<string | null> {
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
