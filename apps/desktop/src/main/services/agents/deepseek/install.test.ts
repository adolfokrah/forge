import { readFile } from 'fs/promises'
import { describe, expect, it } from 'vitest'
import { checksumFor, installDeepSeek, nodeArchive, nodePaths } from './install'

describe('the DeepSeek installer', () => {
  it('knows the Node build for each platform', () => {
    expect(nodeArchive('darwin-arm64')).toEqual({
      file: 'node-v24.22.3-darwin-arm64.tar.gz',
      root: 'node-v24.22.3-darwin-arm64',
      zip: false
    })
    expect(nodeArchive('win32-x64')?.zip).toBe(true)
  })

  it('reads the checksum nodejs.org publishes', () => {
    const file = 'node-v24.22.3-darwin-arm64.tar.gz'
    const sums = `abc${'0'.repeat(61)}  ${file}\ndef${'0'.repeat(61)}  other.tar.gz\n`
    expect(checksumFor(sums, file)).toBe(`abc${'0'.repeat(61)}`)
    expect(checksumFor(sums, 'missing.tar.gz')).toBeNull()
  })

  it('finds Node and npm inside the unpacked folder', () => {
    const paths = nodePaths('/tmp/node')
    expect(paths.node).toMatch(/(bin\/node|node\.exe)$/)
    expect(paths.npm).toContain('npm-cli.js')
  })
})

// Opt-in: FORGE_DSH_INSTALL_DIR=/tmp/forge-dsh-install pnpm test (downloads Node and the packages).
const dir = process.env.FORGE_DSH_INSTALL_DIR
describe.skipIf(!dir)('the DeepSeek installer, live', () => {
  it('installs the pinned harness from the registry', async () => {
    const managed = await installDeepSeek(() => {}, fetch, dir!)
    expect(managed.version).toBe('0.3.0-rc.1')
    expect((await readFile(managed.launcher)).length).toBeGreaterThan(0)
  }, 1_800_000)
})
