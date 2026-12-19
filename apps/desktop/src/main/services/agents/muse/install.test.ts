import { afterAll, describe, expect, it, vi } from 'vitest'
import { createHash } from 'crypto'
import { readFile, rm } from 'fs/promises'
import { join } from 'path'

const root = vi.hoisted(() => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { mkdtempSync } = require('fs') as typeof import('fs')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { tmpdir } = require('os') as typeof import('os')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { join } = require('path') as typeof import('path')
  return mkdtempSync(join(tmpdir(), 'forge-muse-'))
})
vi.mock('../shell-env', async (orig) => ({
  ...(await orig<typeof import('../shell-env')>()),
  RUNTIME_DIR: root
}))

const { installMuse, managedMuse } = await import('./install')
const { MUSE_FOLDER, museBuild } = await import('../pins')

afterAll(() => rm(root, { recursive: true, force: true }))

const PROGRAM = Buffer.from('#!/bin/sh\necho muse\n')
const URL = 'https://lookaside.facebook.com/lookaside/muse/download/?file=muse-test'
const served = (): typeof fetch =>
  vi.fn(async () => new Response(new Uint8Array(PROGRAM))) as unknown as typeof fetch

describe('Muse install', () => {
  it('pins a sha256 for every computer', () => {
    for (const p of ['darwin-arm64', 'darwin-x64', 'linux-x64', 'win32-x64'] as const)
      expect(museBuild(p).sha256).toMatch(/^[0-9a-f]{64}$/)
  })

  it('refuses a download that doesn’t match its checksum', async () => {
    const dir = join(root, 'bad')
    await expect(
      installMuse(() => {}, served(), dir, { url: URL, sha256: '0'.repeat(64) })
    ).rejects.toThrow(/checksum/)
    expect(await managedMuse(dir)).toBeNull()
  })

  it('puts Meta’s program in its own folder', async () => {
    const dir = join(root, 'good')
    const sha256 = createHash('sha256').update(PROGRAM).digest('hex')
    const got = await installMuse(() => {}, served(), dir, { url: URL, sha256 })
    const exe = process.platform === 'win32' ? 'muse.exe' : 'muse'
    expect(got.bin).toBe(join(dir, MUSE_FOLDER, exe))
    expect(await readFile(got.bin)).toEqual(PROGRAM)
  })
})
