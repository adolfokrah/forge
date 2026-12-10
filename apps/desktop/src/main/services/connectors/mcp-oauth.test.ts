import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createHash } from 'crypto'

const kv = new Map<string, string>()
vi.mock('../../lib/db', () => ({
  getDb: () => ({
    prepare: (sql: string) => ({
      get: (key: string) => (kv.has(key) ? { value: kv.get(key) } : undefined),
      run: (key: string, value?: string) => {
        if (sql.startsWith('DELETE')) kv.delete(key)
        else kv.set(key, value!)
      }
    })
  })
}))
vi.mock('electron', () => ({
  safeStorage: {
    isEncryptionAvailable: () => true,
    encryptString: (s: string) => Buffer.from(`enc:${s}`),
    decryptString: (b: Buffer) => b.toString().replace(/^enc:/, '')
  }
}))

const o = await import('./mcp-oauth')

/** A fetch that answers from a table of URL -> [status, body]. */
function fake(
  routes: Record<string, [number, unknown]>,
  seen: { url: string; init?: RequestInit }[] = []
): typeof fetch {
  return (async (url: string, init?: RequestInit) => {
    seen.push({ url, init })
    const r = routes[url]
    if (!r) return new Response('nope', { status: 404 })
    return new Response(JSON.stringify(r[1]), {
      status: r[0],
      headers: { 'content-type': 'application/json' }
    })
  }) as unknown as typeof fetch
}

const AS = {
  issuer: 'https://auth.example.com/t',
  authorization_endpoint: 'https://auth.example.com/authorize',
  token_endpoint: 'https://auth.example.com/token',
  registration_endpoint: 'https://auth.example.com/register',
  revocation_endpoint: 'https://auth.example.com/revoke',
  code_challenge_methods_supported: ['S256'],
  scopes_supported: ['openid', 'email', 'offline_access', 'mcp:read', 'mcp:write']
}

const saved = (s: object): void =>
  void kv.set('connector-oauth:x', Buffer.from(`enc:${JSON.stringify(s)}`).toString('base64'))

describe('MCP sign-in', () => {
  beforeEach(() => kv.clear())

  it('finds the sign-in server from the path-specific resource metadata, then the origin', async () => {
    const f = fake({
      'https://mcp.example.com/.well-known/oauth-protected-resource/v2/mcp': [
        200,
        {
          resource: 'https://mcp.example.com/v2/mcp',
          authorization_servers: ['https://auth.example.com/t'],
          scopes_supported: ['read']
        }
      ]
    })
    expect(await o.resourceMeta('https://mcp.example.com/v2/mcp', f)).toEqual({
      resource: 'https://mcp.example.com/v2/mcp',
      authorizationServer: 'https://auth.example.com/t',
      scopes: ['read']
    })
    // No metadata at all: older servers sign in at their own origin.
    expect(
      (await o.resourceMeta('https://old.example.com/mcp', fake({}))).authorizationServer
    ).toBe('https://old.example.com')
  })

  it('reads the authorization server with the RFC 8414 path form and insists on https and S256', async () => {
    const m = await o.serverMeta(
      'https://auth.example.com/t',
      fake({ 'https://auth.example.com/.well-known/oauth-authorization-server/t': [200, AS] })
    )
    expect(m.tokenEndpoint).toBe('https://auth.example.com/token')
    expect(m.registrationEndpoint).toBe('https://auth.example.com/register')
    await expect(
      o.serverMeta(
        'https://a.example.com',
        fake({
          'https://a.example.com/.well-known/oauth-authorization-server': [
            200,
            { ...AS, issuer: 'https://a.example.com', code_challenge_methods_supported: ['plain'] }
          ]
        })
      )
    ).rejects.toThrow(/PKCE/)
    await expect(
      o.serverMeta(
        'https://a.example.com',
        fake({
          'https://a.example.com/.well-known/oauth-authorization-server': [
            200,
            {
              ...AS,
              issuer: 'https://a.example.com',
              token_endpoint: 'http://evil.example.com/token'
            }
          ]
        })
      )
    ).rejects.toThrow(/https/)
  })

  it('makes an S256 PKCE pair and asks for refresh and identity scopes when offered', async () => {
    const { verifier, challenge } = o.pkce()
    expect(challenge).toBe(createHash('sha256').update(verifier).digest('base64url'))
    expect(verifier.length).toBeGreaterThanOrEqual(43)
    const server = await o.serverMeta(
      'https://auth.example.com/t',
      fake({ 'https://auth.example.com/.well-known/oauth-authorization-server/t': [200, AS] })
    )
    expect(
      o.scopesFor(
        { resource: 'r', authorizationServer: 'a', scopes: ['mcp:read', 'mcp:write'] },
        server
      )
    ).toEqual(['mcp:read', 'mcp:write', 'offline_access', 'openid', 'email'])
  })

  it("asks only for a connector's own scopes when it names them", async () => {
    const o = await import('./mcp-oauth')
    const server = {
      issuer: 'https://auth.example.com',
      issInResponse: false,
      authorizationEndpoint: 'https://auth.example.com/a',
      tokenEndpoint: 'https://auth.example.com/t',
      scopes: ['openid', 'email', 'insight:read', 'billing:write']
    }
    expect(
      o.scopesFor(
        { resource: 'r', authorizationServer: 'a', scopes: ['insight:read', 'billing:write'] },
        server,
        ['insight:read', 'not-offered:read']
      )
    ).toEqual(['insight:read', 'openid', 'email'])
  })

  it('registers as a public client with the loopback address', async () => {
    const seen: { url: string; init?: RequestInit }[] = []
    const server = await o.serverMeta(
      'https://auth.example.com/t',
      fake({ 'https://auth.example.com/.well-known/oauth-authorization-server/t': [200, AS] })
    )
    const client = await o.register(
      server,
      'http://127.0.0.1:5555/callback',
      fake({ 'https://auth.example.com/register': [201, { client_id: 'abc' }] }, seen)
    )
    expect(client).toEqual({ clientId: 'abc', clientSecret: undefined })
    const body = JSON.parse(String(seen[0].init?.body))
    expect(body.redirect_uris).toEqual(['http://127.0.0.1:5555/callback'])
    expect(body.token_endpoint_auth_method).toBe('none')
    // Without this some servers (Anedai) treat Forge as a web app and refuse the loopback address.
    expect(body.application_type).toBe('native')
    await expect(o.register({ ...server, registrationEndpoint: undefined }, 'x')).rejects.toThrow(
      /register/
    )
  })

  it('the loopback listener only takes a code with the right state', async () => {
    const back = await o.loopback('good-state', 5000)
    expect(back.redirectUri).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/callback$/)
    const wrong = await fetch(`${back.redirectUri}?code=stolen&state=bad`)
    expect(await wrong.text()).toMatch(/not from Forge/)
    await fetch(`${back.redirectUri}?code=the-code&state=good-state`)
    await expect(back.code).resolves.toEqual({ code: 'the-code', iss: null })

    const denied = await o.loopback('s2', 5000)
    await fetch(`${denied.redirectUri}?error=access_denied&state=s2`)
    await expect(denied.code).rejects.toThrow(/cancelled/)
  })

  it('uses a fresh token as is, refreshes one about to end, and drops a refused refresh', async () => {
    const now = 1_000_000
    saved({
      clientId: 'c',
      tokenEndpoint: 'https://auth.example.com/token',
      resource: 'r',
      accessToken: 'old',
      refreshToken: 'rt',
      expiresAt: now + 3_600_000
    })
    expect(await o.oauthToken('x', fake({}), now)).toBe('old')

    saved({
      clientId: 'c',
      tokenEndpoint: 'https://auth.example.com/token',
      resource: 'r',
      accessToken: 'old',
      refreshToken: 'rt',
      expiresAt: now + 10_000
    })
    const seen: { url: string; init?: RequestInit }[] = []
    const f = fake(
      {
        'https://auth.example.com/token': [
          200,
          { access_token: 'new', expires_in: 3600, refresh_token: 'rt2' }
        ]
      },
      seen
    )
    expect(await o.oauthToken('x', f, now)).toBe('new')
    expect(String(seen[0].init?.body)).toMatch(/grant_type=refresh_token&refresh_token=rt/)
    expect(o.loadOAuth('x')).toMatchObject({
      accessToken: 'new',
      refreshToken: 'rt2',
      expiresAt: now + 3_600_000
    })

    saved({
      clientId: 'c',
      tokenEndpoint: 'https://auth.example.com/token',
      resource: 'r',
      accessToken: 'old',
      refreshToken: 'rt',
      expiresAt: now
    })
    expect(
      await o.oauthToken(
        'x',
        fake({ 'https://auth.example.com/token': [400, { error: 'invalid_grant' }] }),
        now
      )
    ).toBeNull()
    expect(o.loadOAuth('x')).toBeNull()

    saved({ clientId: 'c', tokenEndpoint: 't', resource: 'r', accessToken: 'old', expiresAt: now })
    expect(await o.oauthToken('x', fake({}), now)).toBeNull()
  })

  it('reads a display name from the id_token and revokes on disconnect', async () => {
    const jwt = `x.${Buffer.from(JSON.stringify({ email: 'ada@example.com' })).toString('base64url')}.y`
    expect(o.accountFromIdToken(jwt)).toBe('ada@example.com')
    expect(o.accountFromIdToken('garbage')).toBeUndefined()
    saved({
      clientId: 'c',
      tokenEndpoint: 't',
      revocationEndpoint: 'https://auth.example.com/revoke',
      resource: 'r',
      accessToken: 'a',
      refreshToken: 'rt'
    })
    const seen: { url: string; init?: RequestInit }[] = []
    await o.disconnectOAuth('x', fake({ 'https://auth.example.com/revoke': [200, {}] }, seen))
    expect(o.loadOAuth('x')).toBeNull()
    expect(seen.map((s) => String(s.init?.body))).toEqual([
      'token=rt&token_type_hint=refresh_token&client_id=c',
      'token=a&token_type_hint=access_token&client_id=c'
    ])
  })

  it('only uses metadata that is for this MCP server and its own sign-in server', async () => {
    expect(o.checkResource(undefined, 'https://mcp.example.com/v2/mcp')).toBe(
      'https://mcp.example.com/v2/mcp'
    )
    expect(o.checkResource('https://mcp.example.com/', 'https://mcp.example.com/v2/mcp')).toBe(
      'https://mcp.example.com/'
    )
    expect(() =>
      o.checkResource('https://evil.example.com/v2/mcp', 'https://mcp.example.com/v2/mcp')
    ).toThrow(/different address/)
    expect(() =>
      o.checkResource('https://mcp.example.com/other', 'https://mcp.example.com/v2/mcp')
    ).toThrow(/different address/)
    await expect(
      o.serverMeta(
        'https://auth.example.com/t',
        fake({
          'https://auth.example.com/.well-known/oauth-authorization-server/t': [
            200,
            { ...AS, issuer: 'https://evil.example.com' }
          ]
        })
      )
    ).rejects.toThrow(/don't match/)
  })

  it('refreshes once when several runs need a token at the same time', async () => {
    const now = 1_000_000
    saved({
      clientId: 'c',
      tokenEndpoint: 'https://auth.example.com/token',
      resource: 'r',
      accessToken: 'old',
      refreshToken: 'rt',
      expiresAt: now
    })
    const seen: { url: string }[] = []
    const f = fake(
      {
        'https://auth.example.com/token': [
          200,
          { access_token: 'new', refresh_token: 'rt2', expires_in: 3600 }
        ]
      },
      seen
    )
    const [a, b] = await Promise.all([o.oauthToken('x', f, now), o.oauthToken('x', f, now)])
    expect([a, b]).toEqual(['new', 'new'])
    expect(seen.filter((r) => r.url.includes('/token'))).toHaveLength(1)
  })
})
