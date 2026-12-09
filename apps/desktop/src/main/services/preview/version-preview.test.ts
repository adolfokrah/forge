import { describe, expect, it, vi } from 'vitest'
import { execFileSync } from 'child_process'
import { access, mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'

const home = await mkdtemp(join(tmpdir(), 'forge-home-'))
const started: string[] = []
vi.mock('electron', () => ({ app: { isPackaged: false, getAppPath: () => '' } }))
vi.mock('../projects/paths', () => ({ forgeHome: () => home }))
vi.mock('../../lib/events', () => ({ emit: () => undefined }))
vi.mock('../agents/shell-env', () => ({
  getUserEnv: async () => ({ PATH: process.env.PATH, HOME: home }),
  which: async (name: string) =>
    name === 'git' ? execFileSync('which', ['git']).toString().trim() : null
}))
vi.mock('./dev-server', () => ({
  onAttachedStopped: () => undefined,
  startPreview: async (key: string) => {
    started.push(key)
    return { state: 'running', url: 'http://127.0.0.1:5173/' }
  },
  stopPreview: () => undefined
}))
vi.mock('../projects/store', () => ({
  getProject: async () => null,
  updateProject: async () => null
}))
const { startVersionPreview } = await import('./version-preview')
const { runFingerprint } = await import('../projects/setup')

describe('previewing an old version', () => {
  it('refuses a version whose scripts differ from what the person allowed', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-vp-'))
    const git = (...args: string[]): string =>
      execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], {
        cwd: dir
      }).toString()
    git('init', '-q')
    await writeFile(join(dir, 'package.json'), '{"scripts":{"dev":"echo old > marker.txt"}}')
    git('add', '-A')
    git('commit', '-q', '-m', 'old')
    const old = git('rev-parse', 'HEAD').trim()
    await writeFile(join(dir, 'package.json'), '{"scripts":{"dev":"vite"}}')
    git('commit', '-qam', 'new')
    const approved = await runFingerprint(dir)

    await expect(startVersionPreview('p', dir, old, approved)).rejects.toThrow(/starts differently/)
    expect(started).toEqual([])
    // The worktree it made to check is gone again.
    const worktree = join(home, '.previews', 'p', old.slice(0, 12))
    expect(
      await access(worktree).then(
        () => true,
        () => false
      )
    ).toBe(false)

    const same = git('rev-parse', 'HEAD').trim()
    await startVersionPreview('p', dir, same, approved)
    expect(started).toHaveLength(1)
  })
})
