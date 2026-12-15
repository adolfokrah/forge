import { describe, expect, it, vi } from 'vitest'
import { mkdtemp, readFile, writeFile, access } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { execFileSync } from 'child_process'

vi.mock('electron', () => ({ BrowserWindow: { getAllWindows: () => [] } }))
const { listVersions, parseLog, parseNumstat, restoreVersion, saveVersion, versionFiles } =
  await import('./git')

const PROJECT = '44444444-4444-4444-8444-444444444444'

async function repo(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'forge-history-'))
  execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: dir })
  await writeFile(join(dir, 'App.tsx'), 'v1\n')
  await saveVersion(dir, PROJECT, 'Started from a blank site')
  return dir
}

describe('history', () => {
  it('lists versions newest first, numbered from the first, with summaries', async () => {
    const dir = await repo()
    await writeFile(join(dir, 'App.tsx'), 'v2\n')
    await saveVersion(dir, PROJECT, 'Add a hero', 'Added a big hero at the top.')
    const versions = await listVersions(dir)
    expect(versions.map((v) => [v.number, v.title, v.current])).toEqual([
      [2, 'Add a hero', true],
      [1, 'Started from a blank site', false]
    ])
    expect(versions[0].summary).toBe('Added a big hero at the top.')
  })

  it('numbers versions from the first even when only the newest are listed', () => {
    const FIELD = '\x1f'
    const RECORD = '\x1e'
    const log = ['c', 'b']
      .map((h) => [h, `Version ${h}`, '', '2026-12-15T10:00:00Z'].join(FIELD) + RECORD)
      .join('')
    // 1,891 versions in all; the log shows the newest two.
    expect(parseLog(log, 1891).map((v) => v.number)).toEqual([1891, 1890])
    expect(parseLog(log).map((v) => v.number)).toEqual([2, 1])
  })

  it('does not save a version when nothing changed', async () => {
    const dir = await repo()
    expect(await saveVersion(dir, PROJECT, 'Nothing')).toBe(false)
  })

  it('describes changed files in plain words', async () => {
    const dir = await repo()
    await writeFile(join(dir, 'App.tsx'), 'v2\nmore\n')
    await saveVersion(dir, PROJECT, 'Edit')
    const [head] = await listVersions(dir)
    expect(await versionFiles(dir, head.hash)).toEqual([
      { path: 'App.tsx', label: 'the page layout', status: 'changed', added: 2, removed: 1 }
    ])
  })

  it('restores an old version as a new version, keeping all history', async () => {
    const dir = await repo()
    await writeFile(join(dir, 'App.tsx'), 'v2\n')
    await writeFile(join(dir, 'Extra.tsx'), 'new file\n')
    await saveVersion(dir, PROJECT, 'Second')
    const first = (await listVersions(dir)).at(-1)!

    const restored = await restoreVersion(dir, PROJECT, first.hash)
    expect(restored.title).toBe('Restored version 1')
    expect(await readFile(join(dir, 'App.tsx'), 'utf-8')).toBe('v1\n')
    await expect(access(join(dir, 'Extra.tsx'))).rejects.toThrow()
    expect((await listVersions(dir)).length).toBe(3)
  })

  it('reads added, removed and changed files from git output', () => {
    expect(
      parseNumstat('3\t0\tsrc/Hero.tsx\n0\t5\told.css', 'A\tsrc/Hero.tsx\nD\told.css')
    ).toMatchObject([
      { path: 'src/Hero.tsx', status: 'added', added: 3, label: 'the Hero section' },
      { path: 'old.css', status: 'removed', removed: 5 }
    ])
  })

  it('keeps a project inside a bigger repo (a monorepo app) to its own folder', async () => {
    const root = await mkdtemp(join(tmpdir(), 'forge-mono-'))
    const git = (...a: string[]): string =>
      execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], {
        cwd: root
      }).toString()
    git('init', '-q', '-b', 'main')
    execFileSync('mkdir', ['-p', 'apps/site', 'apps/app'], { cwd: root })
    await writeFile(join(root, 'apps/app/main.ts'), 'app v1\n')
    await writeFile(join(root, 'apps/site/index.html'), 'site v1\n')
    git('add', '-A')
    git('commit', '-q', '-m', 'Monorepo start')
    const site = join(root, 'apps/site')

    // Work in progress elsewhere in the repo, some of it staged.
    await writeFile(join(root, 'apps/app/main.ts'), 'app WIP\n')
    git('add', 'apps/app/main.ts')
    await writeFile(join(site, 'index.html'), 'site v2\n')
    expect(await saveVersion(site, PROJECT, 'Site v2')).toBe(true)

    // The version holds only the site's file, named relative to the site.
    const versions = await listVersions(site)
    expect(versions[0].title).toBe('Site v2')
    expect((await versionFiles(site, versions[0].hash)).map((f) => f.path)).toEqual(['index.html'])
    // The other app's change is still uncommitted (and still staged).
    expect(git('status', '--porcelain', '--', 'apps/app')).toMatch(/^M /)

    // Restoring the first version rolls back the site only.
    await restoreVersion(site, PROJECT, versions[1].hash)
    expect(await readFile(join(site, 'index.html'), 'utf-8')).toBe('site v1\n')
    expect(await readFile(join(root, 'apps/app/main.ts'), 'utf-8')).toBe('app WIP\n')
  })
})
