import { beforeEach, describe, expect, it, vi } from 'vitest'

const killed: number[] = []
let stillOurs = true
let spawned = 0
vi.mock('electron', () => ({ app: { isPackaged: false, getAppPath: () => '' } }))
vi.mock('../../lib/events', () => ({ emit: () => undefined }))
vi.mock('../agents/shell-env', () => ({ getUserEnv: async () => ({ PATH: process.env.PATH }) }))
vi.mock('./leftovers', () => ({ remember: () => undefined, forget: () => undefined }))
vi.mock('../../lib/spawn', () => ({
  spawnTool: () => {
    spawned++
    throw new Error('Forge would have started its own server')
  }
}))
vi.mock('../../lib/platform', async (orig) => ({
  ...(await orig<typeof import('../../lib/platform')>()),
  killTree: (pid: number) => killed.push(pid)
}))
vi.mock('./running-servers', () => ({
  findRunningServer: async () => ({ pid: 999_999, port: 5173, url: 'http://localhost:5173/' }),
  stillRunsFrom: async () => stillOurs
}))
const { startPreview, stopPreview, previewStatus, releaseAttached } = await import('./dev-server')

describe('a dev server that was already running', () => {
  beforeEach(() => {
    killed.length = 0
    // Only the checked process is signalled (not its process group).
    vi.spyOn(process, 'kill').mockImplementation(((pid: number, sig?: string | number) => {
      if (sig === 'SIGTERM') killed.push(pid)
      else if (sig === 0) throw new Error('gone')
      return true
    }) as typeof process.kill)
    spawned = 0
    stillOurs = true
  })

  it('is shown instead of starting a second one', async () => {
    const status = await startPreview('p1', '/a/shop', '/a/shop', { attach: true })
    expect(status).toEqual({
      state: 'running',
      url: 'http://localhost:5173/',
      attached: { port: 5173, pid: 999_999 }
    })
    expect(spawned).toBe(0)
    stopPreview('p1')
  })

  it('is only let go of when the preview stops, never closed', async () => {
    await startPreview('p2', '/a/shop', '/a/shop', { attach: true })
    stopPreview('p2')
    expect(killed).toEqual([])
    expect(previewStatus('p2')).toEqual({ state: 'stopped' })
  })

  it('is closed for "Let Forge run it" only while it still runs from the project', async () => {
    await startPreview('p3', '/a/shop', '/a/shop', { attach: true })
    expect(await releaseAttached('p3', '/a/shop')).toBe(true)
    expect(killed).toEqual([999_999])
    vi.restoreAllMocks()
  })

  it('is left running if its process moved to another folder or port', async () => {
    await startPreview('p4', '/a/shop', '/a/shop', { attach: true })
    stillOurs = false
    expect(await releaseAttached('p4', '/a/shop')).toBe(false)
    expect(killed).toEqual([])
    expect(previewStatus('p4')).toEqual({ state: 'stopped' })
  })
})
