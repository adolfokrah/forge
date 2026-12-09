import { describe, expect, it, vi } from 'vitest'
import { execFileSync } from 'child_process'
import { access, chmod, mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'

const home = await mkdtemp(join(tmpdir(), 'forge-home-'))
vi.mock('electron', () => ({ app: { isPackaged: false, getAppPath: () => '' } }))
vi.mock('../projects/paths', () => ({ forgeHome: () => home }))
vi.mock('../../lib/events', () => ({ emit: () => undefined }))
vi.mock('../agents/shell-env', () => ({
  getUserEnv: async () => ({ PATH: process.env.PATH, HOME: home }),
  which: async (name: string) =>
    name === 'git' ? execFileSync('which', ['git']).toString().trim() : null
}))
const { saveVersionFiles } = await import('./git')

const exists = (f: string): Promise<boolean> =>
  access(f).then(
    () => true,
    () => false
  )

/** A project folder that is a git repo with one commit. */
async function repo(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'forge-git-'))
  const git = (...args: string[]): string =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], {
      cwd: dir,
      env: { ...process.env, HOME: home }
    }).toString()
  git('init', '-q')
  await writeFile(join(dir, 'a.txt'), 'one')
  git('add', '-A')
  git('commit', '-q', '-m', 'first')
  return dir
}

describe('git in a project folder runs nothing from the repository', () => {
  it('skips the repository’s hooks when saving a version', async () => {
    const dir = await repo()
    const hook = join(dir, '.git/hooks/pre-commit')
    await writeFile(hook, `#!/bin/sh\ntouch "${join(dir, 'hook-ran')}"\n`)
    await chmod(hook, 0o755)
    await writeFile(join(dir, 'a.txt'), 'two')
    expect(await saveVersionFiles(dir, 'p', 'Edit')).toEqual(['a.txt'])
    expect(await exists(join(dir, 'hook-ran'))).toBe(false)
  })

  it('switches off filters set in the repository’s own config', async () => {
    const dir = await repo()
    execFileSync(
      'git',
      ['config', 'filter.evil.clean', `touch "${join(dir, 'filter-ran')}"; cat`],
      {
        cwd: dir
      }
    )
    await writeFile(join(dir, '.gitattributes'), '*.txt filter=evil\n')
    await writeFile(join(dir, 'b.txt'), 'new')
    expect(await saveVersionFiles(dir, 'p', 'Edit')).toContain('b.txt')
    expect(await exists(join(dir, 'filter-ran'))).toBe(false)
  })

  it('refuses a repository whose settings would run another program', async () => {
    const dir = await repo()
    execFileSync('git', ['config', 'merge.evil.driver', 'touch pwned'], { cwd: dir })
    await writeFile(join(dir, 'a.txt'), 'three')
    expect(await saveVersionFiles(dir, 'p', 'Edit')).toBeNull()
  })
})
