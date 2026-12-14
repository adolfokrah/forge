import { execFileSync } from 'child_process'
import { createHash } from 'crypto'
import { mkdtemp, readFile, readdir, rm, stat, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { basename, join } from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { run } from '../../../lib/process'
import type { InstallProgress } from '../managed'
import { AGY_FOLDER, AGY_VERSION, agyBuild, type AgyBuild, type Platform } from '../pins'
import { installAntigravity, managedAntigravity } from './install'

let dir: string

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'forge-agy-'))
})

afterEach(() => rm(dir, { recursive: true, force: true }))

const sha512 = (data: Buffer): string => createHash('sha512').update(data).digest('hex')

const directBuild = (data: Buffer): AgyBuild => ({
  url: 'https://example.test/agy.exe',
  sha512: sha512(data),
  archive: false
})

const archiveBuild = (data: Buffer): AgyBuild => ({
  url: 'https://example.test/agy.tar.gz',
  sha512: sha512(data),
  archive: true
})

async function tarGz(binary: string): Promise<Buffer> {
  const temp = await mkdtemp(join(tmpdir(), 'forge-agy-tar-'))
  try {
    await writeFile(join(temp, 'antigravity'), binary, { mode: 0o755 })
    const archive = join(temp, 'agy.tar.gz')
    execFileSync('tar', ['-czf', archive, '-C', temp, 'antigravity'])
    return await readFile(archive)
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
}

describe('the Antigravity installer', () => {
  it('pins a build for every platform, with the Linux musl variants', () => {
    const platforms: Platform[] = [
      'darwin-arm64',
      'darwin-x64',
      'linux-arm64',
      'linux-x64',
      'win32-arm64',
      'win32-x64'
    ]
    for (const platform of platforms) {
      const build = agyBuild(platform)
      expect(build?.url).toContain(AGY_VERSION)
      expect(build?.sha512).toMatch(/^[0-9a-f]{128}$/)
      expect(build?.archive).toBe(!platform.startsWith('win32'))
    }
    expect(agyBuild('linux-x64', true)?.url).toContain('/linux-x64-musl/')
    expect(agyBuild('linux-arm64', true)?.url).toContain('/linux-arm-musl/')
    expect(AGY_FOLDER).toBe(`agy-${AGY_VERSION}`)
  })

  it.skipIf(process.platform === 'win32')(
    'downloads, checks, unpacks and installs Gemini once',
    async () => {
      const data = await tarGz('#!/bin/sh\necho 1.5.30\n')
      const build = archiveBuild(data)
      const fetcher = vi.fn(async () => new Response(new Uint8Array(data)))
      const fetchImpl = fetcher as unknown as typeof fetch
      const seen: InstallProgress[] = []

      const got = await installAntigravity((p) => seen.push(p), fetchImpl, dir, build)
      expect(basename(got.bin)).toBe('agy')
      expect(got.version).toBe(AGY_VERSION)
      expect(await readFile(got.bin, 'utf-8')).toContain('echo 1.5.30')
      expect((await stat(got.bin)).mode & 0o111).not.toBe(0)
      expect(await managedAntigravity(dir)).toMatchObject({ bin: got.bin, version: AGY_VERSION })
      expect(fetcher).toHaveBeenCalledWith(build.url)
      expect(seen.some((p) => p.message.startsWith('Downloading Gemini'))).toBe(true)
      expect(seen.some((p) => p.message.startsWith('Unpacking Gemini'))).toBe(true)
      expect(await readdir(dir)).toEqual([AGY_FOLDER])

      // Already set up: no second download.
      await expect(installAntigravity(() => {}, fetchImpl, dir, build)).resolves.toMatchObject({
        bin: got.bin
      })
      expect(fetcher).toHaveBeenCalledTimes(1)
    }
  )

  it('installs a direct Windows build without unpacking', async () => {
    const data = Buffer.from('MZ-forge-test')
    const build = directBuild(data)
    const fetcher = vi.fn(async () => new Response(new Uint8Array(data)))
    const seen: InstallProgress[] = []
    const got = await installAntigravity(
      (p) => seen.push(p),
      fetcher as unknown as typeof fetch,
      dir,
      build
    )
    expect(basename(got.bin)).toBe(process.platform === 'win32' ? 'agy.exe' : 'agy')
    expect(await readFile(got.bin)).toEqual(data)
    expect(seen.some((p) => p.message.startsWith('Setting up Gemini'))).toBe(true)
    expect(await readdir(dir)).toEqual([AGY_FOLDER])
  })

  it('leaves nothing behind when the checksum is wrong', async () => {
    const data = Buffer.from('MZ-forge-test')
    const build: AgyBuild = {
      url: 'https://example.test/agy.exe',
      sha512: sha512(Buffer.from('different')),
      archive: false
    }
    const fetcher = vi.fn(async () => new Response(new Uint8Array(data)))
    await expect(
      installAntigravity(() => {}, fetcher as unknown as typeof fetch, dir, build)
    ).rejects.toThrow(/didn’t match/)
    expect(await readdir(dir)).toEqual([])
    expect(await managedAntigravity(dir)).toBeNull()
  })
})

// Opt-in: FORGE_AGY_INSTALL_DIR=/tmp/forge-agy pnpm test (downloads the pinned CLI).
const liveDir = process.env['FORGE_AGY_INSTALL_DIR']
describe.skipIf(!liveDir)('the Antigravity installer, live', () => {
  it('installs the pinned CLI from Google and it runs', async () => {
    const managed = await installAntigravity(() => {}, fetch, liveDir!)
    expect(managed.version).toBe(AGY_VERSION)
    const res = await run(managed.bin, ['--version'], {
      env: { ...process.env, AGY_CLI_DISABLE_AUTO_UPDATE: 'true' },
      timeoutMs: 60_000
    })
    expect(res.code).toBe(0)
    expect(res.stdout).toContain(AGY_VERSION)
  }, 1_800_000)
})
