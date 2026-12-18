import { describe, expect, it, vi } from 'vitest'
import { mkdtemp, rename, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { execFileSync } from 'child_process'

vi.mock('../agents/shell-env', () => ({
  getUserEnv: async () => ({ ...process.env }),
  which: async (name: string) =>
    name === 'git' ? execFileSync('which', ['git']).toString().trim() : null
}))
vi.mock('../hosting/secrets', () => ({
  secretValues: async () => [['DATABASE_PASSWORD', 'hunter2-very-secret']]
}))
const { findSecretsInPatch, guardSecrets } = await import('./secrets')

const STRIPE = 'sk_test_' + 'a'.repeat(24)

const sh = (cwd: string, ...args: string[]): string =>
  execFileSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@t', ...args], { cwd }).toString()

async function repo(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'forge-secrets-'))
  sh(dir, 'init', '-q', '-b', 'main')
  await writeFile(join(dir, 'ok.ts'), 'export const x = 1\n')
  sh(dir, 'add', '-A')
  sh(dir, 'commit', '-qm', 'start')
  return dir
}

describe('findSecretsInPatch', () => {
  it('flags added keys and secret files, not removed lines or examples', () => {
    const patch = [
      'diff --git a/a.ts b/a.ts',
      '+++ b/a.ts',
      `+const k = '${STRIPE}'`,
      'diff --git a/b.ts b/b.ts',
      '+++ b/b.ts',
      `-const old = '${STRIPE}'`,
      'diff --git a/.env.example b/.env.example',
      '+++ b/.env.example',
      '+KEY=',
      'diff --git a/certs/deploy.pem b/certs/deploy.pem',
      '+++ b/certs/deploy.pem',
      'diff --git a/gone.env b/gone.env',
      '+++ /dev/null'
    ].join('\n')
    expect(findSecretsInPatch(patch)).toEqual(['a.ts', 'certs/deploy.pem'])
  })

  it('flags literal secret values from .env.local', () => {
    const patch = 'diff --git a/db.ts b/db.ts\n+++ b/db.ts\n+const pw = "hunter2-very-secret"'
    expect(findSecretsInPatch(patch, ['hunter2-very-secret'])).toEqual(['db.ts'])
  })
})

describe('guardSecrets', () => {
  it('blocks a key that was committed and later removed', async () => {
    const dir = await repo()
    await writeFile(join(dir, 'db.ts'), `export const key = '${STRIPE}'\n`)
    sh(dir, 'add', '-A')
    sh(dir, 'commit', '-qm', 'add key')
    await writeFile(join(dir, 'db.ts'), 'export const key = process.env.KEY\n')
    sh(dir, 'commit', '-qam', 'move key')
    await expect(guardSecrets(dir, null)).rejects.toThrow(/db\.ts/)
  })

  it('blocks a renamed file that holds a secret value', async () => {
    const dir = await repo()
    sh(dir, 'tag', 'base')
    await writeFile(join(dir, 'ok.ts'), 'export const pw = "hunter2-very-secret"\n')
    sh(dir, 'commit', '-qam', 'pw')
    sh(dir, 'tag', 'pushed')
    await rename(join(dir, 'ok.ts'), join(dir, 'config.ts'))
    sh(dir, 'add', '-A')
    sh(dir, 'commit', '-qm', 'rename')
    await expect(guardSecrets(dir, 'pushed..HEAD')).rejects.toThrow(/config\.ts/)
  })

  it('lets clean changes through', async () => {
    const dir = await repo()
    await writeFile(join(dir, 'ok.ts'), 'export const x = 2\n')
    sh(dir, 'commit', '-qam', 'change')
    await expect(guardSecrets(dir, null)).resolves.toBeUndefined()
  })
})
