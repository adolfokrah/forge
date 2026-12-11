import { checkResource, https, sameIssuer, strings } from './oauth-logic'
import type { OAuthState, ResourceMeta, ServerMeta } from './oauth-logic'

// The MCP sign-in's network calls: reading the server's metadata (RFC 9728, RFC 8414),
// registering Forge (RFC 7591) and asking for tokens.

/** The fetch function, passed in so tests can stand in for the service. */
export type Fetch = typeof fetch

/** Headers sent with every sign-in request. */
export const ua = { 'User-Agent': 'Forge', Accept: 'application/json' }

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
        resource: checkResource(m.resource, mcpUrl),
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
    // RFC 8414 3.3: the metadata must name the sign-in server it was fetched for.
    if (typeof m.issuer === 'string' && !sameIssuer(m.issuer, issuer))
      throw new Error("The service's sign-in details don't match its address, so Forge stopped.")
    return {
      issuer: typeof m.issuer === 'string' ? m.issuer : issuer,
      issInResponse: m.authorization_response_iss_parameter_supported === true,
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

/** Posts to the token address; throws (with the HTTP status) when the service refuses. */
export async function tokenRequest(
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
