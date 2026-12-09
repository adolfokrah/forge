import { describe, expect, it, vi, beforeEach } from 'vitest'
import { mkdtemp, readFile, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join, resolve } from 'path'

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
vi.mock('../agents/instructions', () => ({
  FORGE_PLUGIN_DIR: resolve(__dirname, '../../../../resources/forge-plugin')
}))

const reg = await import('./registry')
const auth = await import('./auth')
const { toAuthUser, pickColumn } = await import('./database')
const P = '33333333-3333-4333-8333-333333333333'
const HOST = 'ep-cool-cat-123-pooler.c-2.us-east-2.aws.neon.tech'
const AUTH_URL = 'https://ep-cool-cat-123.neonauth.c-2.us-east-2.aws.neon.tech/neondb/auth'

interface Call {
  method: string
  path: string
  auth: string | null
  body: unknown
}

/** A pretend Neon API: one project and branch; Neon Auth off unless `enabled`. */
function fakeNeon(opts: { enabled?: boolean; raceOn?: boolean } = {}): {
  fetchImpl: typeof fetch
  calls: Call[]
} {
  const calls: Call[] = []
  let enabled = !!opts.enabled
  const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = String(input).replace('https://console.neon.tech/api/v2', '')
    const method = init?.method ?? 'GET'
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    calls.push({ method, path, auth: new Headers(init?.headers).get('authorization'), body })
    const json = (data: unknown, status = 200): Response =>
      new Response(JSON.stringify(data), {
        status,
        headers: { 'content-type': 'application/json' }
      })
    if (path.startsWith('/projects?')) return json({ projects: [{ id: 'p1' }] })
    if (path === '/users/me/organizations') return json({ organizations: [] })
    if (path === '/projects/p1/endpoints')
      return json({ endpoints: [{ id: 'ep-cool-cat-123', branch_id: 'br-1' }] })
    const b = '/projects/p1/branches/br-1'
    const config = { base_url: `${AUTH_URL}/`, jwks_url: `${AUTH_URL}/.well-known/jwks.json` }
    if (path === `${b}/auth` && method === 'GET')
      return enabled ? json(config) : json({ message: 'not found' }, 404)
    if (path === `${b}/auth` && method === 'POST') {
      if (opts.raceOn) {
        enabled = true
        return json({ message: 'auth already enabled' }, 409)
      }
      enabled = true
      return json({ ...config, secret_server_key: 'sk-once', pub_client_key: '' }, 201)
    }
    if (path.startsWith(`${b}/auth/users/`) && method === 'DELETE')
      return new Response(null, { status: 204 })
    return json({ message: `unexpected ${method} ${path}` }, 500)
  })
  return { fetchImpl: fetchImpl as unknown as typeof fetch, calls }
}

async function project(host = HOST): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'forge-auth-'))
  await writeFile(join(dir, '.env.local'), `DATABASE_URL="postgresql://u:pw@${host}/neondb"\n`)
  return dir
}

describe('Neon Auth (sign-in)', () => {
  beforeEach(async () => {
    kv.clear()
    await reg.addConnector(P, 'neon')
    await reg.setAccountToken('neon', 'napi_account_key')
  })

  it('switches it on with the API key and writes only the site settings', async () => {
    const dir = await project()
    const { fetchImpl, calls } = fakeNeon()
    expect(await auth.authStatus(P, dir, fetchImpl)).toEqual({ state: 'not-set-up' })
    expect(await auth.setUpAuth(P, dir, fetchImpl)).toEqual({ state: 'ready' })

    const post = calls.find((c) => c.method === 'POST')!
    expect(post.path).toBe('/projects/p1/branches/br-1/auth')
    expect(post.body).toEqual({ auth_provider: 'better_auth' })
    expect(post.auth).toBe('Bearer napi_account_key')

    const env = await readFile(join(dir, '.env.local'), 'utf-8')
    expect(env).toContain(`NEON_AUTH_BASE_URL="${AUTH_URL}"`)
    expect(env).toContain(`VITE_NEON_AUTH_URL="${AUTH_URL}"`)
    expect(env).toContain(`NEON_AUTH_JWKS_URL="${AUTH_URL}/.well-known/jwks.json"`)
    expect(env).toMatch(/^NEON_AUTH_COOKIE_SECRET="[A-Za-z0-9_-]{43}"$/m)
    expect(env).not.toContain('napi_account_key')
    expect(env).not.toContain('sk-once')
    expect(await auth.authStatus(P, dir, fetchImpl)).toEqual({ state: 'ready' })
  })

  it('reuses sign-in that is already on, and keeps the cookie secret on a second run', async () => {
    const dir = await project()
    const { fetchImpl, calls } = fakeNeon({ enabled: true })
    await auth.setUpAuth(P, dir, fetchImpl)
    expect(calls.some((c) => c.method === 'POST')).toBe(false)
    const first = await readFile(join(dir, '.env.local'), 'utf-8')
    await auth.setUpAuth(P, dir, fetchImpl)
    expect(await readFile(join(dir, '.env.local'), 'utf-8')).toBe(first)
  })

  it('reads the settings when it was switched on in the meantime', async () => {
    const dir = await project()
    const { fetchImpl } = fakeNeon({ raceOn: true })
    expect(await auth.setUpAuth(P, dir, fetchImpl)).toEqual({ state: 'ready' })
    expect(await readFile(join(dir, '.env.local'), 'utf-8')).toContain(AUTH_URL)
  })

  it('says it is unavailable on Azure-hosted Neon projects, and off without Neon', async () => {
    const azure = await project('ep-x-1.westus3.azure.neon.tech')
    expect(await auth.authStatus(P, azure, fakeNeon().fetchImpl)).toEqual({ state: 'unavailable' })
    await reg.removeConnector(P, 'neon')
    expect(await auth.authStatus(P, azure)).toEqual({ state: 'off' })
  })

  it('removes an account through the Neon Auth API', async () => {
    const dir = await project()
    const { fetchImpl, calls } = fakeNeon({ enabled: true })
    await auth.deleteAuthUser(P, dir, 'user/../1', fetchImpl)
    const del = calls.find((c) => c.method === 'DELETE')!
    expect(del.path).toBe('/projects/p1/branches/br-1/auth/users/user%2F..%2F1')
  })

  it('sets sign-in up only when a message asks for accounts', () => {
    expect(auth.wantsAccounts('Add sign up and log in so customers can see their orders')).toBe(
      true
    )
    expect(auth.wantsAccounts('Make a members-only page')).toBe(true)
    expect(auth.wantsAccounts('Make the header blue')).toBe(false)
    expect(auth.wantsAccounts('Show how many users visited')).toBe(false)
  })

  it('makes a 43-character cookie secret each time', () => {
    const a = auth.cookieSecret()
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(auth.cookieSecret()).not.toBe(a)
  })
})

describe('Accounts list', () => {
  it('maps neon_auth user rows', () => {
    const when = new Date('2026-12-09T10:00:00Z')
    expect(
      toAuthUser({ id: 'u1', name: 'Ama', email: 'ama@x.com', verified: true, created: when })
    ).toEqual({
      id: 'u1',
      name: 'Ama',
      email: 'ama@x.com',
      verified: true,
      created: '2026-12-09T10:00:00.000Z'
    })
    expect(toAuthUser({ id: 2, name: null, email: null, verified: 'f', created: null })).toEqual({
      id: '2',
      name: '',
      email: '',
      verified: false,
      created: ''
    })
  })

  it('picks camelCase or snake_case columns', () => {
    expect(pickColumn(new Set(['emailVerified']), 'emailVerified', 'email_verified')).toBe(
      'emailVerified'
    )
    expect(pickColumn(new Set(['email_verified']), 'emailVerified', 'email_verified')).toBe(
      'email_verified'
    )
    expect(pickColumn(new Set(), 'createdAt', 'created_at')).toBeNull()
  })
})
