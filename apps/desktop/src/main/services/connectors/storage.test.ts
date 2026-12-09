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
const storage = await import('./storage')
const P = '22222222-2222-4222-8222-222222222222'
const HOST = 'ep-cool-cat-123-pooler.c-2.us-east-2.aws.neon.tech'
const STORE = 'https://br-1.storage.c-2.us-east-2.aws.neon.tech'

/** A pretend Neon API: one project with one branch; storage on unless told otherwise. */
interface Call {
  method: string
  url: string
  auth: string | null
  body: unknown
}

function fakeNeon(opts: { storage?: boolean; objects?: string[][] } = {}): {
  fetchImpl: typeof fetch
  calls: Call[]
} {
  const calls: Call[] = []
  const buckets: { name: string; access_level: string }[] = []
  let page = 0
  const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    const method = init?.method ?? 'GET'
    const auth = new Headers(init?.headers).get('authorization')
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    calls.push({ method, url, auth, body })
    const json = (data: unknown, status = 200): Response =>
      new Response(JSON.stringify(data), {
        status,
        headers: { 'content-type': 'application/json' }
      })
    const path = url.replace('https://console.neon.tech/api/v2', '')
    if (path.startsWith('/projects?')) return json({ projects: [{ id: 'p1' }] })
    if (path === '/users/me/organizations') return json({ organizations: [] })
    if (path === '/projects/p1/endpoints')
      return json({ endpoints: [{ id: 'ep-cool-cat-123', branch_id: 'br-1' }] })
    const b = '/projects/p1/branches/br-1'
    if (path === `${b}/storage`)
      return opts.storage === false
        ? json({ message: 'not found' }, 404)
        : json({ enabled: true, s3_endpoint: STORE, region: 'us-east-2', force_path_style: true })
    if (path === `${b}/buckets` && method === 'GET') return json({ buckets })
    if (path === `${b}/buckets` && method === 'POST') {
      const { name, access_level } = body as { name: string; access_level: string }
      buckets.push({ name, access_level })
      return json({ bucket: { name, access_level, created_at: '' } }, 201)
    }
    if (path === `${b}/credentials`)
      return json({ token_id: 'key-id-1', s3_secret_access_key: 'storage-secret-1' }, 201)
    if (path.startsWith(`${b}/buckets/my-bakery-files/objects?`)) {
      const keys = opts.objects?.[page] ?? []
      page++
      const more = page < (opts.objects?.length ?? 0)
      return json({
        objects: keys.map((key) => ({
          key,
          size: 10,
          last_modified: '2026-12-09T10:00:00Z',
          etag: 'e'
        })),
        folders: [],
        prefix: '',
        is_truncated: more,
        ...(more ? { next_cursor: `c${page}` } : {})
      })
    }
    return json({ message: `unexpected ${method} ${path}` }, 500)
  })
  return { fetchImpl: fetchImpl as unknown as typeof fetch, calls }
}

async function project(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'forge-store-'))
  await writeFile(join(dir, '.env.local'), `DATABASE_URL="postgresql://u:pw@${HOST}/db"\n`)
  await reg.addConnector(P, 'neon')
  await reg.setAccountToken('neon', 'napi_account_key')
  return dir
}

describe('Neon file storage', () => {
  beforeEach(() => kv.clear())

  it('derives valid bucket names from the site name', () => {
    expect(storage.bucketNames('My Bakery!')).toEqual({
      files: 'my-bakery-files',
      public: 'my-bakery-public'
    })
    expect(storage.bucketNames('Café Ölé')).toEqual({
      files: 'cafe-ole-files',
      public: 'cafe-ole-public'
    })
    expect(storage.bucketNames('***').files).toBe('site-files')
    expect(storage.bucketNames('x'.repeat(80)).files.length).toBeLessThanOrEqual(63)
  })

  it('sets up both buckets and a storage-only key, and never writes the Neon API key', async () => {
    const dir = await project()
    const neon = fakeNeon()
    const status = await storage.setUpStorage(P, dir, 'My Bakery', neon.fetchImpl)
    expect(status).toEqual({
      state: 'ready',
      buckets: [
        { name: 'my-bakery-files', public: false },
        { name: 'my-bakery-public', public: true }
      ]
    })
    const env = await readFile(join(dir, '.env.local'), 'utf-8')
    expect(env).toMatch(/^NEON_STORAGE_KEY_ID="key-id-1"$/m)
    expect(env).toMatch(/^NEON_STORAGE_SECRET="storage-secret-1"$/m)
    expect(env).toMatch(new RegExp(`^NEON_STORAGE_URL="${STORE}"$`, 'm'))
    expect(env).toMatch(/^NEON_STORAGE_REGION="us-east-2"$/m)
    expect(env).toMatch(/^NEON_STORAGE_BUCKET="my-bakery-files"$/m)
    expect(env).toMatch(
      new RegExp(`^VITE_NEON_STORAGE_PUBLIC_URL="${STORE}/my-bakery-public"$`, 'm')
    )
    expect(env).not.toContain('napi_account_key')
    // The key asked for is storage-only, and every call used the account key.
    const cred = neon.calls.find((c) => c.url.endsWith('/credentials'))
    expect(cred?.body).toMatchObject({
      scopes: ['storage:read', 'storage:write'],
      principal_type: 'user'
    })
    expect(neon.calls.every((c) => c.auth === 'Bearer napi_account_key')).toBe(true)

    // Calling again doesn't make another key.
    await storage.setUpStorage(P, dir, 'My Bakery', neon.fetchImpl)
    expect(neon.calls.filter((c) => c.url.endsWith('/credentials'))).toHaveLength(1)
  })

  it('says so when the Neon region has no storage, and changes nothing', async () => {
    const dir = await project()
    const neon = fakeNeon({ storage: false })
    expect(await storage.setUpStorage(P, dir, 'Shop', neon.fetchImpl)).toEqual({
      state: 'unavailable'
    })
    expect(await storage.storageStatus(P, dir, neon.fetchImpl)).toEqual({ state: 'unavailable' })
    expect(await readFile(join(dir, '.env.local'), 'utf-8')).not.toMatch(/NEON_STORAGE/)
  })

  it('reports what is missing before it can set up', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-store-'))
    expect(await storage.storageStatus(P, dir)).toEqual({ state: 'off' })
    await reg.addConnector(P, 'neon')
    expect(await storage.storageStatus(P, dir)).toEqual({ state: 'no-account' })
    await reg.setAccountToken('neon', 'napi_account_key')
    expect(await storage.storageStatus(P, dir)).toEqual({ state: 'no-database' })
  })

  it('searches file names across pages', async () => {
    const dir = await project()
    const neon = fakeNeon({
      objects: [
        ['a/cup.jpg', 'b/plate.png'],
        ['c/Cup-2.jpg', 'notes.txt']
      ]
    })
    await storage.setUpStorage(P, dir, 'My Bakery', neon.fetchImpl)
    const found = await storage.listFiles(
      P,
      dir,
      'my-bakery-files',
      { cursor: null, search: 'cup' },
      neon.fetchImpl
    )
    expect(found.files.map((f) => f.key)).toEqual(['a/cup.jpg', 'c/Cup-2.jpg'])
    expect(found.files.every((f) => f.image)).toBe(true)
    expect(found.cursor).toBeNull()
    expect(storage.matchesSearch('Photos/CUP.jpg', ' cup ')).toBe(true)
    expect(storage.matchesSearch('plate.png', 'cup')).toBe(false)
  })

  it('reads the Postgres host only from Neon database addresses', () => {
    expect(storage.neonHost(`postgresql://u:p@${HOST}/db?sslmode=require`)).toBe(HOST)
    expect(storage.neonHost('postgresql://u:p@localhost/db')).toBeNull()
    expect(storage.neonHost('not a url')).toBeNull()
  })
})

/** Two projects in one Neon account: the site's own (p-site) and another one (p-other). */
function twoProjects(): { fetchImpl: typeof fetch; calls: Call[] } {
  const calls: Call[] = []
  const buckets: Record<string, { name: string; access_level: string }[]> = {}
  let keys = 0
  const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    const method = init?.method ?? 'GET'
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    calls.push({ method, url, auth: null, body })
    const json = (data: unknown, status = 200): Response =>
      new Response(JSON.stringify(data), {
        status,
        headers: { 'content-type': 'application/json' }
      })
    const path = url.replace('https://console.neon.tech/api/v2', '')
    if (path.startsWith('/projects?'))
      return json({ projects: [{ id: 'p-site' }, { id: 'p-other' }] })
    if (path === '/users/me/organizations') return json({ organizations: [] })
    if (path === '/projects/p-site/endpoints')
      return json({ endpoints: [{ id: 'ep-site-1', branch_id: 'br-site' }] })
    if (path === '/projects/p-other/endpoints')
      return json({ endpoints: [{ id: 'ep-other-9', branch_id: 'br-other' }] })
    const m = path.match(/^\/projects\/(p-[a-z]+)\/branches\/(br-[a-z]+)(\/.*)$/)
    if (!m) return json({ message: 'unexpected' }, 500)
    const [, , br, rest] = m
    if (rest === '/storage') return json({ enabled: true, s3_endpoint: STORE, region: 'us-east-2' })
    if (rest === '/buckets' && method === 'GET') return json({ buckets: buckets[br] ?? [] })
    if (rest === '/buckets' && method === 'POST') {
      ;(buckets[br] ??= []).push(body as { name: string; access_level: string })
      return json({}, 201)
    }
    if (rest === '/credentials')
      return json({ token_id: `kid-${++keys}`, s3_secret_access_key: `secret-${br}` }, 201)
    if (rest.startsWith('/credentials/') && method === 'DELETE')
      return new Response(null, { status: 204 })
    if (rest === '/auth' && method === 'GET') return json({ message: 'none' }, 404)
    if (rest === '/auth' && method === 'POST')
      return json({ base_url: `https://auth.${br}.example/`, jwks_url: 'j' }, 201)
    return json({ message: `unexpected ${method} ${path}` }, 500)
  })
  return { fetchImpl: fetchImpl as unknown as typeof fetch, calls }
}

const SITE_HOST = 'ep-site-1-pooler.c-2.us-east-2.aws.neon.tech'
const OTHER_HOST = 'ep-other-9.c-2.us-east-2.aws.neon.tech'

describe('the Neon project a site uses', () => {
  beforeEach(() => kv.clear())

  it('never follows an edited DATABASE_URL to another project until the person agrees', async () => {
    const { setUpAuth, ensureAuth } = await import('./auth')
    const dir = await mkdtemp(join(tmpdir(), 'forge-pin-'))
    await writeFile(join(dir, '.env.local'), `DATABASE_URL="postgres://x:x@${SITE_HOST}/x"\n`)
    await reg.addConnector(P, 'neon')
    await reg.setAccountToken('neon', 'napi_account_key')
    const neon = twoProjects()
    vi.stubGlobal('fetch', neon.fetchImpl)
    try {
      await storage.setUpStorage(P, dir, 'Shop', neon.fetchImpl)
      expect(await readFile(join(dir, '.env.local'), 'utf-8')).toMatch(/secret-br-site/)

      // The AI points DATABASE_URL at another project and drops the storage settings.
      const edited = `DATABASE_URL="postgres://x:x@${OTHER_HOST}/x"\n`
      await writeFile(join(dir, '.env.local'), edited)
      neon.calls.length = 0
      await storage.ensureStorage(P, dir, 'Shop')
      await ensureAuth(P, dir, 'add a login page')
      const touched = neon.calls.filter((c) => c.url.includes('/projects/p-other/branches'))
      expect(touched).toEqual([])
      expect(neon.calls.some((c) => c.method !== 'GET')).toBe(false)
      expect(await readFile(join(dir, '.env.local'), 'utf-8')).toBe(edited)
      expect(await storage.storageStatus(P, dir, neon.fetchImpl)).toEqual({ state: 'moved' })
      expect(await setUpAuth(P, dir, neon.fetchImpl)).toEqual({ state: 'moved' })
      await expect(
        storage.listFiles(P, dir, 'shop-files', { cursor: null, search: '' }, neon.fetchImpl)
      ).rejects.toThrow(/different Neon project/)

      // The person chooses the new project in the Neon tab: now it's set up there.
      expect(await storage.useCurrentNeonProject(P, dir, neon.fetchImpl)).toEqual({
        state: 'not-set-up'
      })
      await storage.ensureStorage(P, dir, 'Shop')
      await ensureAuth(P, dir, 'add a login page')
      const env = await readFile(join(dir, '.env.local'), 'utf-8')
      expect(env).toMatch(/secret-br-other/)
      expect(env).toMatch(/auth\.br-other\.example/)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('keeps a complete storage key, and revokes a broken one it replaces', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-key-'))
    await writeFile(
      join(dir, '.env.local'),
      `DATABASE_URL="postgres://x:x@${SITE_HOST}/x"\nNEON_STORAGE_KEY_ID="kid-old"\nNEON_STORAGE_SECRET="s-old"\n`
    )
    await reg.addConnector(P, 'neon')
    await reg.setAccountToken('neon', 'napi_account_key')
    const neon = twoProjects()
    await storage.setUpStorage(P, dir, 'Shop', neon.fetchImpl)
    expect(neon.calls.some((c) => c.url.endsWith('/credentials'))).toBe(false)
    expect(await readFile(join(dir, '.env.local'), 'utf-8')).toMatch(/NEON_STORAGE_SECRET="s-old"/)

    await writeFile(
      join(dir, '.env.local'),
      `DATABASE_URL="postgres://x:x@${SITE_HOST}/x"\nNEON_STORAGE_KEY_ID="kid-old"\n`
    )
    neon.calls.length = 0
    await storage.setUpStorage(P, dir, 'Shop', neon.fetchImpl)
    expect(neon.calls.filter((c) => c.method === 'DELETE').map((c) => c.url)).toEqual([
      'https://console.neon.tech/api/v2/projects/p-site/branches/br-site/credentials/kid-old'
    ])
  })

  it('shows only images as thumbnails', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-thumb-'))
    await writeFile(join(dir, '.env.local'), `DATABASE_URL="postgres://x:x@${SITE_HOST}/x"\n`)
    await reg.addConnector(P, 'neon')
    await reg.setAccountToken('neon', 'napi_account_key')
    const neon = twoProjects()
    await storage.setUpStorage(P, dir, 'Shop', neon.fetchImpl)
    const serve = (type: string): typeof fetch =>
      (async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)
        if (url.includes('/presign'))
          return new Response(
            JSON.stringify({ url: 'https://files.example/x', method: 'GET', headers: {} })
          )
        if (url === 'https://files.example/x')
          return new Response('<p>x</p>', { headers: { 'content-type': type } })
        return neon.fetchImpl(input, init)
      }) as typeof fetch
    expect(
      await storage.fileThumbnail(P, dir, 'shop-files', 'a.png', serve('text/html'))
    ).toBeNull()
    expect(await storage.fileThumbnail(P, dir, 'shop-files', 'a.png', serve('image/png'))).toMatch(
      /^data:image\/png;base64,/
    )
  })
})
