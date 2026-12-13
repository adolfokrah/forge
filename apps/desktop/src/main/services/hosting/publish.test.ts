import { describe, expect, it, vi } from 'vitest'
import { mkdir, mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join, relative } from 'path'

vi.mock('electron', () => ({ BrowserWindow: { getAllWindows: () => [] } }))
vi.mock('../../lib/db', () => ({ getDb: () => ({}) }))
const { build, failure, manifestFor, suggestName } = await import('./publish')

describe('publishing', () => {
  it('suggests an address from the project name', () => {
    expect(suggestName('Online Store Handmade')).toBe('online-store-handmade')
    expect(suggestName('Café Ñandú!!')).toBe('cafe-nandu')
    expect(suggestName('!!!')).toBe('my-site')
  })

  it('lists built files with sizes and fingerprints, never secrets', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-pub-'))
    await mkdir(join(dir, 'assets'))
    await writeFile(join(dir, 'index.html'), '<h1>Hi</h1>')
    await writeFile(join(dir, 'assets', 'app.js'), 'console.log(1)')
    await writeFile(join(dir, '.env.local'), 'SECRET=1')
    const m = await manifestFor(dir)
    expect(m.map((a) => a.path).sort()).toEqual(['/assets/app.js', '/index.html'])
    for (const a of m) expect(a.hash).toMatch(/^[0-9a-f]{32}$/)
    expect(m.find((a) => a.path === '/index.html')?.size).toBe(11)
  })
})

describe('publishing a plain HTML site', () => {
  const site = async (files: Record<string, string>): Promise<string> => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-pub-'))
    for (const [f, text] of Object.entries(files)) {
      await mkdir(join(dir, f, '..'), { recursive: true })
      await writeFile(join(dir, f), text)
    }
    return dir
  }

  it('publishes the folder as it is, even with a package.json for its tools', async () => {
    for (const pkg of [null, '{"scripts":{"dev":"npx serve"}}']) {
      const dir = await site({
        'index.html': '<h1>Hi</h1>',
        'css/site.css': 'body{}',
        '.well-known/security.txt': 'x',
        '.claude/skills/a/SKILL.md': 'x',
        '.github/workflows/ci.yml': 'x',
        'AGENTS.md': 'x',
        'CLAUDE.md': 'x',
        ...(pkg ? { 'package.json': pkg } : {})
      })
      const built = await build('p', dir)
      expect(built).toMatchObject({ assets: dir, worker: null, asIs: true })
      const paths = (await manifestFor(dir, built.asIs)).map((a) => a.path).sort()
      expect(paths).toEqual(['/.well-known/security.txt', '/css/site.css', '/index.html'])
    }
  })

  it('says plainly that Forge hosting can’t run PHP', async () => {
    const dir = await site({ 'index.php': '<?php echo 1;', 'inc/db.php': '<?php' })
    await expect(build('p', dir)).rejects.toThrow('Forge hosting can’t run PHP')
  })

  it('says which framework hosting cannot run, before building', async () => {
    const nuxt = await site({
      'package.json': JSON.stringify({ dependencies: { nuxt: '3' } }),
      'nuxt.config.ts': ''
    })
    await expect(build('p', nuxt)).rejects.toThrow('Forge hosting doesn’t support Nuxt')
    const next = await site({
      'package.json': JSON.stringify({ dependencies: { next: '15' } })
    })
    await expect(build('p', next)).rejects.toThrow('Forge hosting doesn’t support this Next.js')
  })
})

describe('publishing sites with a server', async () => {
  const { findLeaks, findWorkerBuild } = await import('./publish')

  it('searches every non-media file for secrets, whatever its extension', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-leak2-'))
    const secret = 'super-secret-value-123'
    const files = { 'chunk.cjs': `x="${secret}"`, LICENSE: secret, 'logo.png': secret }
    for (const [f, t] of Object.entries(files)) await writeFile(join(dir, f), t)
    const leaks = await findLeaks(
      Object.keys(files).map((f) => ({ path: `/${f}`, file: join(dir, f) })),
      { API_SECRET: secret }
    )
    expect(leaks).toEqual(['/chunk.cjs (API_SECRET)', '/LICENSE (API_SECRET)'])
  })

  it('finds a Cloudflare build: server modules, settings and public files', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-wk-'))
    await mkdir(join(dir, 'dist', 'server', 'assets'), { recursive: true })
    await mkdir(join(dir, 'dist', 'client'), { recursive: true })
    await writeFile(join(dir, 'dist', 'server', 'index.js'), 'export default {}')
    await writeFile(join(dir, 'dist', 'server', 'index.js.map'), '{}')
    await writeFile(join(dir, 'dist', 'server', 'assets', 'router.js'), 'export const r = 1')
    await writeFile(
      join(dir, 'dist', 'server', 'wrangler.json'),
      JSON.stringify({
        main: 'index.js',
        compatibility_date: '2025-09-02',
        compatibility_flags: ['nodejs_compat'],
        assets: { directory: '../client', run_worker_first: ['/api/*'] }
      })
    )
    const b = await findWorkerBuild(dir)
    expect(b?.assets).toBe(join(dir, 'dist', 'client'))
    expect(b?.worker?.mainModule).toBe('index.js')
    expect(b?.worker?.modules.map((m) => m.name).sort()).toEqual(['assets/router.js', 'index.js'])
    expect(b?.worker?.compatibilityFlags).toEqual(['nodejs_compat'])
    expect(b?.worker?.assetsConfig).toEqual({ run_worker_first: ['/api/*'] })
  })

  it('follows the Vite plugin’s pointer to a build outside dist/ (what wrangler deploy would use)', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-wk2-'))
    await mkdir(join(dir, '.output', 'server', 'assets'), { recursive: true })
    await mkdir(join(dir, '.output', 'client'), { recursive: true })
    await mkdir(join(dir, '.wrangler', 'deploy'), { recursive: true })
    await writeFile(
      join(dir, '.wrangler', 'deploy', 'config.json'),
      JSON.stringify({ configPath: '../../.output/server/wrangler.json', auxiliaryWorkers: [] })
    )
    await writeFile(join(dir, '.output', 'server', 'index.js'), 'export default { fetch() {} }')
    await writeFile(
      join(dir, '.output', 'server', 'assets', 'about.js'),
      'export { a as component }'
    )
    await writeFile(
      join(dir, '.output', 'server', 'wrangler.json'),
      JSON.stringify({
        main: 'index.js',
        compatibility_date: '2025-09-02',
        assets: { directory: '../client' }
      })
    )
    const b = await findWorkerBuild(dir)
    expect(b?.assets).toBe(join(dir, '.output', 'client'))
    expect(b?.worker?.mainModule).toBe('index.js')
    expect(b?.worker?.modules.map((m) => m.name).sort()).toEqual(['assets/about.js', 'index.js'])
  })

  it('never follows a pointer out of the project', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-wk3-'))
    const elsewhere = await mkdtemp(join(tmpdir(), 'forge-elsewhere-'))
    await writeFile(join(elsewhere, 'wrangler.json'), JSON.stringify({ main: 'index.js' }))
    await mkdir(join(dir, '.wrangler', 'deploy'), { recursive: true })
    await writeFile(
      join(dir, '.wrangler', 'deploy', 'config.json'),
      JSON.stringify({
        configPath: relative(join(dir, '.wrangler', 'deploy'), join(elsewhere, 'wrangler.json'))
      })
    )
    await expect(findWorkerBuild(dir)).rejects.toThrow('outside the project')
  })

  it('refuses public files that contain a server secret or a private key format', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-leak-'))
    await writeFile(join(dir, 'a.js'), 'const k = "super-secret-value-123"')
    await writeFile(join(dir, 'b.js'), 'const db = "postgres://u:pw@host/db"')
    await writeFile(join(dir, 'c.js'), 'const ok = 1')
    const files = ['a.js', 'b.js', 'c.js'].map((f) => ({ path: `/${f}`, file: join(dir, f) }))
    expect(await findLeaks(files, { API_KEY: 'super-secret-value-123' })).toEqual([
      '/a.js (API_KEY)',
      '/b.js (a private key)'
    ])
  })

  it('catches Stripe and Paystack secret keys and webhook secrets in pages', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-leak-'))
    // Made-up keys, assembled here so secret scanners don't mistake this file for a leak.
    const fake = (prefix: string): string => `${prefix}${'x1Y2z3'.repeat(4)}`
    const leaked = {
      'pay.js': `const k = "${fake('sk_' + 'test_')}"`,
      'rk.js': `const k = "${fake('rk_' + 'live_')}"`,
      'hook.js': `const s = "${fake('wh' + 'sec_')}"`,
      'pub.js': `const p = "${fake('pk_' + 'test_')}"`
    }
    for (const [f, text] of Object.entries(leaked)) await writeFile(join(dir, f), text)
    const files = Object.keys(leaked).map((f) => ({ path: `/${f}`, file: join(dir, f) }))
    // Publishable keys are meant for the browser; the rest are not.
    expect(await findLeaks(files, {})).toEqual([
      '/pay.js (a private key)',
      '/rk.js (a private key)',
      '/hook.js (a private key)'
    ])
  })

  it('allows the Neon storage address in pages, but never the storage key', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-leak-'))
    const url = 'https://br-x.storage.c-2.us-east-2.aws.neon.tech'
    await writeFile(join(dir, 'img.js'), `const src = "${url}/shop-public/cup.jpg"`)
    await writeFile(join(dir, 'key.js'), 'const k = "neon-storage-secret-abc"')
    const files = ['img.js', 'key.js'].map((f) => ({ path: `/${f}`, file: join(dir, f) }))
    const secrets = {
      NEON_STORAGE_URL: url,
      NEON_STORAGE_BUCKET: 'shop-files',
      NEON_STORAGE_SECRET: 'neon-storage-secret-abc'
    }
    expect(await findLeaks(files, secrets)).toEqual(['/key.js (NEON_STORAGE_SECRET)'])
  })
})

describe('Cloudflare project settings', async () => {
  const { readWranglerConfig, stripJsonc } = await import('./publish')

  it('reads wrangler.jsonc with comments and trailing commas, keeping strings intact', async () => {
    expect(
      JSON.parse(stripJsonc('{\n // note\n "a": "http://x//y", /* b */ "c": [1, 2,],\n}'))
    ).toEqual({ a: 'http://x//y', c: [1, 2] })
    const dir = await mkdtemp(join(tmpdir(), 'forge-wr-'))
    await writeFile(
      join(dir, 'wrangler.jsonc'),
      '{\n  // OpenNext\n  "main": ".open-next/worker.js",\n  "services": [{ "binding": "WORKER_SELF_REFERENCE", "service": "nx" }],\n}'
    )
    expect(await readWranglerConfig(dir)).toMatchObject({ main: '.open-next/worker.js' })
  })
})

describe('publishing only what is inside the project', async () => {
  const { assetsDir, findLeaks, findWorkerBuild } = await import('./publish')
  const { symlink } = await import('fs/promises')

  it('refuses a dist folder that links out of the project', async () => {
    const outside = await mkdtemp(join(tmpdir(), 'forge-outside-'))
    await mkdir(join(outside, 'server'), { recursive: true })
    await writeFile(join(outside, 'server', 'wrangler.json'), JSON.stringify({ main: 'index.js' }))
    await writeFile(join(outside, 'server', 'index.js'), 'export default {}')
    const dir = await mkdtemp(join(tmpdir(), 'forge-linked-'))
    await symlink(outside, join(dir, 'dist'))
    await expect(findWorkerBuild(dir)).rejects.toThrow(/outside the project/)
  })

  it('refuses a default files folder that links out of the project', async () => {
    const outside = await mkdtemp(join(tmpdir(), 'forge-outside-'))
    const dir = await mkdtemp(join(tmpdir(), 'forge-linked-'))
    await symlink(outside, join(dir, 'public'))
    await expect(assetsDir(dir, dir, 'public')).rejects.toThrow(/outside the project/)
    await mkdir(join(dir, 'dist'))
    expect(await assetsDir(dir, dir, 'dist')).toBe(join(dir, 'dist'))
  })

  it('refuses cloud keys and files it cannot read', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-leak3-'))
    // Assembled at runtime so the repository never holds a key-shaped string.
    await writeFile(join(dir, 'creds'), `[default]\naws_secret_access_key = ${'x'.repeat(40)}`)
    await writeFile(join(dir, 'id.js'), `const id = "${'AKIA'}${'ABCDEFGHIJKLMNOP'}"`)
    await writeFile(join(dir, 'mail.js'), `const k = "${'re_'}AbCdEf12_0123456789abcdefABCD"`)
    await writeFile(join(dir, 'cms.js'), `const k = "${'ntn_'}${'a1B2c3D4e5'.repeat(4)}"`)
    await writeFile(join(dir, 'ph.js'), `const k = "${'phx_'}${'a1B2c3D4e5'.repeat(4)}"`)
    await writeFile(join(dir, 'phc.js'), `const k = "${'phc_'}${'a1B2c3D4e5'.repeat(4)}"`)
    await writeFile(
      join(dir, 'old.js'),
      `const k = "${'secret_'}${'a1B2c3D4e5F6g7H8i9J0'.repeat(2)}abc"`
    )
    const leaks = await findLeaks(
      [
        { path: '/creds', file: join(dir, 'creds') },
        { path: '/id.js', file: join(dir, 'id.js') },
        { path: '/mail.js', file: join(dir, 'mail.js') },
        { path: '/cms.js', file: join(dir, 'cms.js') },
        { path: '/ph.js', file: join(dir, 'ph.js') },
        { path: '/phc.js', file: join(dir, 'phc.js') },
        { path: '/old.js', file: join(dir, 'old.js') }
      ],
      {}
    )
    expect(leaks).toEqual([
      '/creds (a private key)',
      '/id.js (a private key)',
      '/mail.js (a private key)',
      '/cms.js (a private key)',
      '/ph.js (a private key)',
      '/old.js (a private key)'
    ])
    expect(await findLeaks([{ path: '/gone.js', file: join(dir, 'gone.js') }], {})).toEqual([
      '/gone.js (Forge couldn’t read it to check it)'
    ])
  })
})

describe('publish errors', () => {
  it('say why, using the line where the tool reported the problem', () => {
    const e = failure('Forge couldn’t bundle the site’s server code. More in Logs.', [
      ' ⛅️ wrangler 4.50.0',
      '\u001b[31m✘ [ERROR]\u001b[0m Could not resolve "node:fs"',
      '    src/server.ts:1:20:'
    ])
    expect(e.message).toBe(
      'Forge couldn’t bundle the site’s server code. More in Logs.\n✘ [ERROR] Could not resolve "node:fs"'
    )
    expect(failure('Failed.', []).message).toBe('Failed.')
  })
})
