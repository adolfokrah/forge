import { afterAll, describe, expect, it, vi } from 'vitest'
import { createHash } from 'crypto'
import { existsSync, mkdtempSync } from 'fs'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { execFileSync } from 'child_process'

const root = vi.hoisted(() => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { mkdtempSync } = require('fs') as typeof import('fs')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { tmpdir } = require('os') as typeof import('os')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { join } = require('path') as typeof import('path')
  return mkdtempSync(join(tmpdir(), 'forge-agents-'))
})
vi.mock('./shell-env', async (orig) => ({
  ...(await orig<typeof import('./shell-env')>()),
  RUNTIME_DIR: root
}))

const {
  downloadVerified,
  installManaged,
  managedAgent,
  onlyFilesAndFolders,
  registryEntry,
  removeOldAgents,
  resolveIn
} = await import('./managed')
const { AGY_FOLDER, pinFor, currentPlatform, CLAUDE_SDK_VERSION } = await import('./pins')
const { agentEnv, billingSource } = await import('./agent-env')

afterAll(() => rm(root, { recursive: true, force: true }))

const integrityOf = (data: Buffer): string =>
  `sha512-${createHash('sha512').update(data).digest('base64')}`

/** A fetch that serves the registry entry and the tarball for one package. */
function fakeRegistry(
  name: string,
  version: string,
  tarball: Buffer,
  integrity = integrityOf(tarball)
): typeof fetch {
  const url = `https://registry.npmjs.org/${name}/-/pkg-${version}.tgz`
  return vi.fn(async (input: string | URL | Request) => {
    const u = String(input)
    if (u === url)
      return new Response(new Uint8Array(tarball), {
        headers: { 'content-length': String(tarball.length) }
      })
    if (u.startsWith('https://registry.npmjs.org/'))
      return Response.json({ name, version, dist: { tarball: url, integrity } })
    return new Response('nope', { status: 404 })
  }) as unknown as typeof fetch
}

async function tgz(files: Record<string, string>, mode = 0o755): Promise<Buffer> {
  const dir = mkdtempSync(join(tmpdir(), 'forge-pkg-'))
  for (const [path, text] of Object.entries(files)) {
    await mkdir(join(dir, path, '..'), { recursive: true })
    await writeFile(join(dir, path), text, { mode })
  }
  const out = join(dir, 'out.tgz')
  execFileSync('tar', ['-czf', out, '-C', dir, 'package'])
  return readFile(out)
}

describe('pins', () => {
  it('maps this computer to a supported platform and the right packages', () => {
    expect(currentPlatform('darwin', 'arm64')).toBe('darwin-arm64')
    expect(currentPlatform('win32', 'x64')).toBe('win32-x64')
    expect(currentPlatform('linux', 'ia32')).toBeNull()
    expect(pinFor('claude', 'linux-x64', true).name).toBe(
      '@anthropic-ai/claude-agent-sdk-linux-x64-musl'
    )
    expect(pinFor('claude', 'darwin-arm64', true).name).toBe(
      '@anthropic-ai/claude-agent-sdk-darwin-arm64'
    )
    expect(pinFor('claude', 'linux-arm64', false)).toEqual({
      name: '@anthropic-ai/claude-agent-sdk-linux-arm64',
      version: CLAUDE_SDK_VERSION,
      folder: `claude-${CLAUDE_SDK_VERSION}`
    })
    expect(pinFor('codex', 'win32-arm64').name).toBe('@openai/codex')
    expect(pinFor('codex', 'win32-arm64').version).toMatch(/^\d+\.\d+\.\d+-win32-arm64$/)
  })
})

describe('registry and download', () => {
  const pin = { name: '@openai/codex', version: '1.0.0-darwin-arm64', folder: 'codex-1.0.0' }

  it('trusts only registry.npmjs.org tarballs with a sha512', async () => {
    const ok = fakeRegistry(pin.name, pin.version, Buffer.from('x'))
    expect((await registryEntry(pin, ok)).tarball).toMatch(/^https:\/\/registry\.npmjs\.org\//)
    const elsewhere = vi.fn(async () =>
      Response.json({
        name: pin.name,
        version: pin.version,
        dist: { tarball: 'https://evil.example/x.tgz', integrity: 'sha512-x' }
      })
    ) as unknown as typeof fetch
    await expect(registryEntry(pin, elsewhere)).rejects.toThrow(/can check/)
    const other = vi.fn(async () =>
      Response.json({ name: 'left-pad', version: pin.version, dist: {} })
    ) as unknown as typeof fetch
    await expect(registryEntry(pin, other)).rejects.toThrow(/different package/)
  })

  it('keeps a download only when its sha512 matches', async () => {
    const data = Buffer.from('hello world')
    const dest = join(root, 'dl.bin')
    const f = fakeRegistry(pin.name, pin.version, data)
    const { tarball, integrity } = await registryEntry(pin, f)
    const seen: (number | null)[] = []
    await downloadVerified(tarball, integrity, dest, (p) => seen.push(p), f)
    expect(await readFile(dest, 'utf-8')).toBe('hello world')
    expect(seen.at(-1)).toBe(100)
    await expect(
      downloadVerified(tarball, integrityOf(Buffer.from('other')), dest, () => {}, f)
    ).rejects.toThrow(/didn’t match/)
    expect(existsSync(dest)).toBe(false)
  })
})

describe('unpacked layouts', () => {
  it('refuses links anywhere in the download', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'forge-tree-'))
    await mkdir(join(dir, 'a'))
    await writeFile(join(dir, 'a', 'f'), 'x')
    expect(await onlyFilesAndFolders(dir)).toBe(true)
    await symlink('/etc/passwd', join(dir, 'a', 'link'))
    expect(await onlyFilesAndFolders(dir)).toBe(false)
  })

  it('finds Codex through its own layout file, and not outside it', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'forge-codex-'))
    const target = join(dir, 'package', 'vendor', 'aarch64-apple-darwin')
    await mkdir(join(target, 'bin'), { recursive: true })
    await mkdir(join(target, 'codex-path'))
    await writeFile(join(target, 'bin', 'codex'), '#!/bin/sh\n', { mode: 0o755 })
    const layout = (entrypoint: string): string =>
      JSON.stringify({ layoutVersion: 1, entrypoint, pathDir: 'codex-path' })
    await writeFile(join(target, 'codex-package.json'), layout('bin/codex'))
    expect(await resolveIn('codex', dir)).toEqual({
      bin: join(target, 'bin', 'codex'),
      pathDir: join(target, 'codex-path')
    })
    await writeFile(join(target, 'codex-package.json'), layout('../../../../../bin/sh'))
    expect(await resolveIn('codex', dir)).toBeNull()
    await writeFile(join(target, 'codex-package.json'), layout('/bin/sh'))
    expect(await resolveIn('codex', dir)).toBeNull()
  })
})

describe('installManaged', () => {
  it('downloads, checks, unpacks and sets up Claude Code once', async () => {
    const platform = currentPlatform()
    if (!platform || platform.startsWith('win32')) return
    const pin = pinFor('claude', platform)
    const data = await tgz({ 'package/claude': '#!/bin/sh\necho 2.1.337\n' })
    const f = fakeRegistry(pin.name, pin.version, data)
    const got = await installManaged('claude', () => {}, f)
    expect(got.bin).toBe(join(root, 'agents', pin.folder, 'package', 'claude'))
    expect(await managedAgent('claude')).toMatchObject({ bin: got.bin })
    // Already set up: no second download.
    const calls = (f as unknown as { mock: { calls: unknown[] } }).mock.calls.length
    await installManaged('claude', () => {}, f)
    expect((f as unknown as { mock: { calls: unknown[] } }).mock.calls.length).toBe(calls)
  })

  it('leaves nothing behind when the download is damaged', async () => {
    const platform = currentPlatform()
    if (!platform || platform.startsWith('win32')) return
    const pin = pinFor('codex', platform)
    const data = await tgz({ 'package/README.md': 'x' })
    const f = fakeRegistry(pin.name, pin.version, data, integrityOf(Buffer.from('tampered')))
    await expect(installManaged('codex', () => {}, f)).rejects.toThrow(/didn’t match/)
    expect(await managedAgent('codex')).toBeNull()
    expect(existsSync(join(root, 'agents', pin.folder))).toBe(false)
  })
})

describe('old agent copies', () => {
  it('keeps the pinned Gemini CLI and removes everything else', async () => {
    if (!currentPlatform()) return
    const dir = await mkdtemp(join(tmpdir(), 'forge-old-agents-'))
    try {
      await mkdir(join(dir, AGY_FOLDER), { recursive: true })
      await mkdir(join(dir, 'agy-0.0.1'), { recursive: true })
      await mkdir(join(dir, 'claude-0.0.1'), { recursive: true })
      await removeOldAgents(dir)
      expect(existsSync(join(dir, AGY_FOLDER))).toBe(true)
      expect(existsSync(join(dir, 'agy-0.0.1'))).toBe(false)
      expect(existsSync(join(dir, 'claude-0.0.1'))).toBe(false)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})

describe('agentEnv', () => {
  const base = {
    PATH: '/usr/bin',
    CLAUDECODE: '1',
    CLAUDE_CODE_ENTRYPOINT: 'cli',
    OPENAI_API_KEY: 'k',
    CODEX_API_KEY: 'k',
    ANTHROPIC_API_KEY: 'k',
    HOME: '/h'
  }

  it('drops session variables, and API keys that would move Codex off the plan', () => {
    const claude = agentEnv('claude', base)
    expect(claude.CLAUDECODE).toBeUndefined()
    expect(claude.CLAUDE_CODE_ENTRYPOINT).toBeUndefined()
    expect(claude.ANTHROPIC_API_KEY).toBe('k')
    expect(claude.HOME).toBe('/h')
    const codex = agentEnv('codex', base, { pathDir: '/codex/path' })
    expect(codex.OPENAI_API_KEY).toBeUndefined()
    expect(codex.CODEX_API_KEY).toBeUndefined()
    expect(codex.PATH?.startsWith('/codex/path')).toBe(true)
    expect(base.CLAUDECODE).toBe('1')
  })

  it('says what Claude Code bills', () => {
    expect(billingSource({})).toBe('plan')
    expect(billingSource({ ANTHROPIC_API_KEY: 'k' })).toBe('api-key')
    expect(billingSource({ CLAUDE_CODE_USE_BEDROCK: '1' })).toBe('cloud')
  })
})
