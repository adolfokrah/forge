import { describe, expect, it, vi, beforeEach } from 'vitest'
import { mkdtemp, readFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join, resolve } from 'path'

const kv = new Map<string, string>()
vi.mock('../../lib/db', () => ({
  getDb: () => ({
    prepare: (sql: string) => ({
      get: (key: string) => (kv.has(key) ? { value: kv.get(key) } : undefined),
      run: (key: string, value?: string) => {
        if (sql.startsWith('DELETE')) kv.delete(key)
        else kv.set(key, value!)
      }
    })
  })
}))
vi.mock('electron', () => ({
  safeStorage: {
    isEncryptionAvailable: () => true,
    encryptString: (s: string) => Buffer.from(`enc:${s}`),
    decryptString: (b: Buffer) => b.toString().replace(/^enc:/, '')
  }
}))
vi.mock('../agents/instructions', () => ({
  FORGE_PLUGIN_DIR: resolve(__dirname, '../../../../resources/forge-plugin')
}))

const reg = await import('./registry')
const { runConnectors } = await import('./run-config')
const P = '11111111-1111-4111-8111-111111111111'

describe('connectors', () => {
  beforeEach(() => kv.clear())

  it('ships Neon, Sign-in, UploadThing and Cashiar with valid manifests and skills', async () => {
    const all = await reg.manifests()
    expect(all.map((m) => m.id).sort()).toEqual(['cashiar', 'neon', 'sign-in', 'uploadthing'])
    for (const m of all) {
      expect(m.icon).toMatch(/^data:image\/svg\+xml;base64,/)
      const skill = await readFile(join(m.dir, 'skills', `forge-${m.id}`, 'SKILL.md'), 'utf-8')
      expect(skill).toMatch(new RegExp(`^---\\nname: forge-${m.id}\\n`))
    }
  })

  it('adds what a connector needs, and removes what depends on one', async () => {
    await reg.addConnector(P, 'sign-in')
    expect(reg.addedIds(P).sort()).toEqual(['neon', 'sign-in'])
    await reg.removeConnector(P, 'neon')
    expect(reg.addedIds(P)).toEqual([])
  })

  it('keeps account keys in the Keychain and site keys in .env.local', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-cx-'))
    await reg.addConnector(P, 'uploadthing')
    let ut = (await reg.listConnectors(P, dir)).find((c) => c.id === 'uploadthing')!
    expect(ut.secretsMissing).toEqual(['UPLOADTHING_TOKEN'])
    await reg.setProjectSecrets(dir, 'uploadthing', { UPLOADTHING_TOKEN: 'tok', OTHER: 'ignored' })
    const env = await readFile(join(dir, '.env.local'), 'utf-8')
    expect(env).toMatch(/^UPLOADTHING_TOKEN="tok"$/m)
    expect(env).not.toMatch(/OTHER/)
    ut = (await reg.listConnectors(P, dir)).find((c) => c.id === 'uploadthing')!
    expect(ut.secretsMissing).toEqual([])

    await reg.setAccountToken('neon', 'napi_secret')
    expect(kv.get('connector-account:neon')).not.toContain('napi_secret')
    expect(reg.accountToken('neon')).toBe('napi_secret')
  })

  it('gives the AI skills, tools with the key in the environment, and what is missing', async () => {
    await reg.addConnector(P, 'neon')
    await reg.addConnector(P, 'uploadthing')
    let run = await runConnectors(P, new Set())
    expect(run.mcp).toEqual([])
    expect(run.instructions).toMatch(/Neon is added but not connected/)
    expect(run.instructions).toMatch(/UploadThing needs UploadThing token/)
    expect(run.instructions).toMatch(/Available in Forge but not added: Cashiar/)

    await reg.setAccountToken('neon', 'napi_secret')
    run = await runConnectors(P, new Set(['UPLOADTHING_TOKEN']))
    expect(run.mcp).toEqual([
      { name: 'neon', url: 'https://mcp.neon.tech/mcp', envVar: 'FORGE_MCP_NEON' }
    ])
    expect(run.env).toEqual({ FORGE_MCP_NEON: 'napi_secret' })
    expect(run.alwaysTools).toContain('mcp__neon__get_database_tables')
    expect(run.pluginDirs).toHaveLength(2)
    expect(run.instructions).not.toMatch(/not connected|needs UploadThing/)
  })
})
