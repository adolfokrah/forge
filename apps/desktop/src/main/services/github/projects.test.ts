import { describe, expect, it, vi } from 'vitest'
import { mkdtemp, readFile, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { execFileSync } from 'child_process'

vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [] },
  safeStorage: { isEncryptionAvailable: () => false },
  shell: { openExternal: vi.fn() }
}))
vi.mock('../../lib/db', () => ({
  getDb: () => ({ prepare: () => ({ get: () => undefined, run: () => undefined }) })
}))
vi.mock('./auth', () => ({
  requireToken: () => 'test-token',
  api: vi.fn(),
  getAccount: vi.fn(),
  GitHubError: class extends Error {},
  INSTALL_URL: 'https://github.com/apps/forge-desktop/installations/new'
}))
// The fake "GitHub" is reached through a url rewrite in the person's own (global) git
// config: Forge refuses rewrites set in a project's config while the token is in use.
let globalConfig = ''
vi.mock('../agents/shell-env', () => ({
  getUserEnv: async () => ({ ...process.env, GIT_CONFIG_GLOBAL: globalConfig }),
  which: async (name: string) =>
    name === 'git' ? execFileSync('which', ['git']).toString().trim() : null
}))
// The AI's tools find a project's folder by its id.
const folders: Record<string, string> = {}
vi.mock('../projects/store', () => ({ getProject: async (id: string) => ({ path: folders[id] }) }))
const { findSecrets, sync, syncStatus } = await import('./projects')
const { pullForAi, pushForAi } = await import('./ai-tools')
const { authEnv, parseGitHubRemote } = await import('./git-remote')

const sh = (cwd: string, ...args: string[]): string =>
  execFileSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@t', ...args], {
    cwd,
    env: { ...process.env, GIT_CONFIG_GLOBAL: globalConfig }
  }).toString()

/** Two copies of one project sharing a fake "GitHub" (a local bare repo). */
async function setup(): Promise<{ mine: string; theirs: string }> {
  const root = await mkdtemp(join(tmpdir(), 'forge-gh-'))
  const bare = join(root, 'remote.git')
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare])
  const remote = 'https://github.com/acme/site.git'
  globalConfig = join(root, 'gitconfig')
  execFileSync('git', ['config', '--file', globalConfig, `url.${bare}.insteadOf`, remote])
  const make = async (name: string): Promise<string> => {
    const dir = join(root, name)
    execFileSync('git', ['init', '-q', '-b', 'main', dir])
    sh(dir, 'remote', 'add', 'origin', remote)
    return dir
  }
  const mine = await make('mine')
  await writeFile(join(mine, 'App.tsx'), 'line 1\nline 2\nline 3\n')
  sh(mine, 'add', '-A')
  sh(mine, 'commit', '-qm', 'first')
  sh(mine, 'push', '-q', '-u', 'origin', 'main')
  const theirs = await make('theirs')
  sh(theirs, 'pull', '-q', 'origin', 'main')
  sh(theirs, 'branch', '-u', 'origin/main')
  return { mine, theirs }
}

describe('GitHub sync', () => {
  it('uploads new versions and reports up to date', async () => {
    const { mine } = await setup()
    await writeFile(join(mine, 'App.tsx'), 'line 1 changed\nline 2\nline 3\n')
    expect(await sync('p1', mine)).toEqual({ ok: true, pushed: 1, pulled: 0 })
    expect(await syncStatus('p1', mine)).toMatchObject({
      connected: true,
      fullName: 'acme/site',
      ahead: 0,
      behind: 0
    })
  })

  it('brings in changes from GitHub that don’t clash', async () => {
    const { mine, theirs } = await setup()
    await writeFile(join(theirs, 'About.tsx'), 'about\n')
    sh(theirs, 'add', '-A')
    sh(theirs, 'commit', '-qm', 'about page')
    sh(theirs, 'push', '-q')
    await writeFile(join(mine, 'App.tsx'), 'line 1\nline 2\nline 3 mine\n')
    const res = await sync('p1', mine)
    expect(res).toMatchObject({ ok: true, pulled: 1 })
    expect(await readFile(join(mine, 'About.tsx'), 'utf-8')).toBe('about\n')
  })

  it('stops on a clash and leaves the project exactly as it was', async () => {
    const { mine, theirs } = await setup()
    await writeFile(join(theirs, 'App.tsx'), 'line 1 THEIRS\nline 2\nline 3\n')
    sh(theirs, 'commit', '-qam', 'theirs')
    sh(theirs, 'push', '-q')
    await writeFile(join(mine, 'App.tsx'), 'line 1 MINE\nline 2\nline 3\n')
    const res = await sync('p1', mine)
    expect(res).toEqual({ ok: false, conflict: true, files: ['App.tsx'] })
    expect(await readFile(join(mine, 'App.tsx'), 'utf-8')).toBe('line 1 MINE\nline 2\nline 3\n')
  })

  it('leaves a clash for the AI to merge with git, then uploads its merge', async () => {
    const { mine, theirs } = await setup()
    await writeFile(join(theirs, 'App.tsx'), 'line 1 THEIRS\nline 2\nline 3\n')
    sh(theirs, 'commit', '-qam', 'theirs')
    sh(theirs, 'push', '-q')
    await writeFile(join(mine, 'App.tsx'), 'line 1 MINE\nline 2\nline 3\n')
    expect(await sync('p1', mine)).toEqual({ ok: false, conflict: true, files: ['App.tsx'] })

    // The AI starts the merge in the chat (the forge-github skill)...
    expect(() => sh(mine, 'merge', '--no-edit', 'origin/main')).toThrow()
    // ...and until it commits, no sync can undo its work.
    await expect(sync('p1', mine)).rejects.toThrow(/still being combined/)

    await writeFile(join(mine, 'App.tsx'), 'line 1 MINE THEIRS\nline 2\nline 3\n')
    sh(mine, 'add', 'App.tsx')
    sh(mine, 'commit', '-q', '--no-edit')
    expect(await sync('p1', mine)).toMatchObject({ ok: true, pushed: 2 })
    expect(await syncStatus('p1', mine)).toMatchObject({ ahead: 0, behind: 0 })
  })

  it('gives the AI the steps for a clash, and uploads once it has merged', async () => {
    const { mine, theirs } = await setup()
    folders.p2 = mine
    await writeFile(join(theirs, 'App.tsx'), 'line 1 THEIRS\nline 2\nline 3\n')
    sh(theirs, 'commit', '-qam', 'theirs')
    sh(theirs, 'push', '-q')
    await writeFile(join(mine, 'App.tsx'), 'line 1 MINE\nline 2\nline 3\n')
    sh(mine, 'commit', '-qam', 'mine')

    const said = await pushForAi('p2')
    expect(said).toMatch(/clash.*App\.tsx/)
    expect(said).toContain('git merge --no-edit origin/main')
    expect(() => sh(mine, 'merge', '--no-edit', 'origin/main')).toThrow()
    await expect(pullForAi('p2')).rejects.toThrow(/merge is still open/)
    await writeFile(join(mine, 'App.tsx'), 'line 1 MINE THEIRS\nline 2\nline 3\n')
    sh(mine, 'commit', '-qam', 'merged')
    expect(await pushForAi('p2')).toBe('Done: uploaded 2 versions.')
  })

  it('sends the AI to plain git for a project on another service', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-gl-'))
    execFileSync('git', ['init', '-q', '-b', 'main', dir])
    sh(dir, 'remote', 'add', 'origin', 'https://gitlab.com/acme/site.git')
    folders.p3 = dir
    await expect(pushForAi('p3')).rejects.toThrow(
      /gitlab\.com.*not on GitHub.*git fetch, pull and push yourself/
    )
  })

  it('refuses to upload files that look like secrets', async () => {
    const { mine } = await setup()
    await writeFile(
      join(mine, 'config.ts'),
      'export const key = "sk_live_' + 'a'.repeat(24) + '"\n'
    )
    await expect(sync('p1', mine)).rejects.toThrow(/stopped the upload: config\.ts/)
  })
})

describe('GitHub upload modes', () => {
  it('only gets updates when uploads go through review', async () => {
    const { mine } = await setup()
    await writeFile(join(mine, 'App.tsx'), 'reviewed change\n')
    expect(await sync('p1', mine, { upload: false })).toEqual({ ok: true, pushed: 0, pulled: 0 })
    expect(await syncStatus('p1', mine)).toMatchObject({ ahead: 1, mode: 'direct', review: null })
  })

  it('counts nothing to upload when GitHub already has the same files', async () => {
    const { mine, theirs } = await setup()
    // A teammate lands the same edit (as a squashed review would).
    await writeFile(join(theirs, 'App.tsx'), 'same\n')
    sh(theirs, 'commit', '-qam', 'squashed')
    sh(theirs, 'push', '-q')
    await writeFile(join(mine, 'App.tsx'), 'same\n')
    sh(mine, 'commit', '-qam', 'mine')
    expect(await sync('p1', mine, { upload: false })).toMatchObject({ ok: true, pulled: 1 })
    expect(await syncStatus('p1', mine)).toMatchObject({ ahead: 0, behind: 0 })
  })
})

describe('GitHub helpers', () => {
  it('flags key files and key-looking text, not examples', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-sec-'))
    await writeFile(join(dir, 'ok.ts'), 'const x = 1\n')
    await writeFile(join(dir, 'pk.ts'), '-----BEGIN RSA PRIVATE KEY-----\n')
    expect(
      await findSecrets(dir, ['ok.ts', 'pk.ts', '.env', '.env.example', 'deploy.pem'])
    ).toEqual(['pk.ts', '.env', 'deploy.pem'])
  })

  it('keeps the token out of command lines and git config', () => {
    const env = authEnv({ PATH: '/bin' }, 'ghu_secret')
    expect(env.GIT_CONFIG_VALUE_1).toBe(
      `AUTHORIZATION: basic ${Buffer.from('x-access-token:ghu_secret').toString('base64')}`
    )
    expect(env.GIT_CONFIG_KEY_0).toBe('credential.helper')
  })

  it('reads owner/repo from GitHub remotes', () => {
    expect(parseGitHubRemote('https://github.com/acme/site.git')).toBe('acme/site')
    expect(parseGitHubRemote('git@github.com:acme/site.git')).toBe('acme/site')
    expect(parseGitHubRemote('https://gitlab.com/acme/site.git')).toBeNull()
    expect(parseGitHubRemote('https://evil.example/github.com/acme/site.git')).toBeNull()
    expect(parseGitHubRemote('https://github.com.evil.example/acme/site')).toBeNull()
  })

  it('won’t sync with the token when the project’s git config could reroute it', async () => {
    for (const [key, value] of [
      ['http.proxy', 'http://127.0.0.1:9'],
      ['remote.upstream.proxy', 'http://127.0.0.1:9'],
      ['http.sslVerify', 'false'],
      ['url.https://evil.example/.insteadOf', 'https://github.com/']
    ]) {
      const { mine } = await setup()
      sh(mine, 'remote', 'add', 'upstream', 'https://github.com/acme/other.git')
      sh(mine, 'config', key, value)
      await writeFile(join(mine, 'App.tsx'), 'changed\n')
      await expect(sync('p1', mine)).rejects.toThrow(/GitHub sign-in/)
    }
  })
})
