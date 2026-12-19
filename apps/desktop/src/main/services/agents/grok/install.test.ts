import { afterAll, describe, expect, it, vi } from 'vitest'
import { createHash } from 'crypto'
import { execFileSync } from 'child_process'
import { existsSync, mkdtempSync } from 'fs'
import { mkdir, readFile, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { brotliCompressSync } from 'zlib'

const root = vi.hoisted(() => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { mkdtempSync } = require('fs') as typeof import('fs')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { tmpdir } = require('os') as typeof import('os')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { join } = require('path') as typeof import('path')
  return mkdtempSync(join(tmpdir(), 'forge-grok-'))
})
vi.mock('../shell-env', async (orig) => ({
  ...(await orig<typeof import('../shell-env')>()),
  RUNTIME_DIR: root
}))

const { installGrok, managedGrok } = await import('./install')
const { GROK_FOLDER, GROK_VERSION, grokPin } = await import('../pins')

afterAll(() => rm(root, { recursive: true, force: true }))

const EXE = process.platform === 'win32' ? 'grok.exe' : 'grok'
const PIN = { name: '@xai-official/grok-test', version: GROK_VERSION, folder: GROK_FOLDER }

/** A package like xAI's: the program Brotli-packed at bin/grok.br. */
async function grokPackage(program: string): Promise<Buffer> {
  const dir = mkdtempSync(join(tmpdir(), 'forge-grok-pkg-'))
  await mkdir(join(dir, 'package', 'bin'), { recursive: true })
  await writeFile(join(dir, 'package', 'bin', `${EXE}.br`), brotliCompressSync(program))
  await writeFile(join(dir, 'package', 'package.json'), '{}')
  const out = join(dir, 'out.tgz')
  execFileSync('tar', ['-czf', out, '-C', dir, 'package'])
  return readFile(out)
}

function fakeRegistry(tarball: Buffer, integrity?: string): typeof fetch {
  const url = `https://registry.npmjs.org/${PIN.name}/-/grok-${PIN.version}.tgz`
  const sum = integrity ?? `sha512-${createHash('sha512').update(tarball).digest('base64')}`
  return vi.fn(async (input: string | URL | Request) => {
    const u = String(input)
    if (u === url) return new Response(new Uint8Array(tarball))
    if (u.startsWith('https://registry.npmjs.org/'))
      return Response.json({
        name: PIN.name,
        version: PIN.version,
        dist: { tarball: url, integrity: sum }
      })
    return new Response('nope', { status: 404 })
  }) as unknown as typeof fetch
}

describe('Grok install', () => {
  it('names xAI’s package for each computer', () => {
    expect(grokPin('darwin-arm64').name).toBe('@xai-official/grok-darwin-arm64')
    expect(grokPin('win32-x64').name).toBe('@xai-official/grok-win32-x64')
  })

  it('refuses a download that doesn’t match its checksum', async () => {
    const dir = join(root, 'bad')
    const fetchImpl = fakeRegistry(await grokPackage('#!/bin/sh\n'), `sha512-${'A'.repeat(86)}==`)
    await expect(installGrok(() => {}, fetchImpl, dir, PIN)).rejects.toThrow(/checksum/)
    expect(await managedGrok(dir)).toBeNull()
  })

  it('unpacks xAI’s packed program into its own folder', async () => {
    const dir = join(root, 'good')
    const fetchImpl = fakeRegistry(await grokPackage('#!/bin/sh\necho grok\n'))
    const got = await installGrok(() => {}, fetchImpl, dir, PIN)
    expect(got).toEqual({
      bin: join(dir, GROK_FOLDER, 'package', 'bin', EXE),
      version: GROK_VERSION
    })
    expect(await readFile(got.bin, 'utf-8')).toBe('#!/bin/sh\necho grok\n')
    expect(existsSync(`${got.bin}.br`)).toBe(false)
    expect(await managedGrok(dir)).toEqual(got)
  })
})
