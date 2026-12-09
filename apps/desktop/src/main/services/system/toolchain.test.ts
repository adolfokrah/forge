import { describe, expect, it, vi } from 'vitest'
import { mkdtemp } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { execFileSync } from 'child_process'

// Install into a throwaway home folder, never the real ~/Forge.
const home = await mkdtemp(join(tmpdir(), 'forge-home-'))
vi.stubEnv('HOME', home)
const events: { target: string; state: string; message: string }[] = []
vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [] },
  shell: { openExternal: vi.fn() }
}))
vi.mock('../../lib/events', () => ({ emit: (_e: string, p: never) => events.push(p) }))
const { install, nodeIsNewEnough, pickLts } = await import('./toolchain')

describe('toolchain', () => {
  it('knows which Node versions run Vite 8', () => {
    expect(nodeIsNewEnough('18.20.0')).toBe(false)
    expect(nodeIsNewEnough('20.18.0')).toBe(false)
    expect(nodeIsNewEnough('20.19.0')).toBe(true)
    expect(nodeIsNewEnough('v22.11.0')).toBe(false)
    expect(nodeIsNewEnough('22.12.0')).toBe(true)
    expect(nodeIsNewEnough('26.13.1')).toBe(true)
  })

  it('picks the newest LTS that is new enough', () => {
    expect(
      pickLts([
        { version: 'v27.0.0', lts: false },
        { version: 'v24.11.0', lts: 'Krypton' },
        { version: 'v22.1.0', lts: 'Jod' }
      ])?.version
    ).toBe('v24.11.0')
  })

  it('downloads, verifies and unpacks Node.js into ~/Forge/runtime/node', async () => {
    await install('node')
    const last = events.filter((e) => e.target === 'node').at(-1)
    expect(last).toMatchObject({ state: 'done' })
    const node = join(home, 'Forge/runtime/node/bin/node')
    expect(execFileSync(node, ['--version']).toString()).toMatch(/^v\d+/)
  }, 240_000)
})
