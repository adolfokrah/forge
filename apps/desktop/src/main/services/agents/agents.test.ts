import { describe, expect, it } from 'vitest'
import { parseAuthStatus, parseVersion } from './claude/detect'
import { mergePath, parseShellPath } from './shell-env'
import { newestExtensionDir } from './locations'
import { claudeOptions, gptOptions } from './model-options'

describe('claude detect', () => {
  it('reads the version from `claude --version`', () => {
    expect(parseVersion('2.1.284 (Claude Code)\n')).toBe('2.1.284')
    expect(parseVersion('')).toBeNull()
  })

  it('reads `claude auth status --json`', () => {
    const out = JSON.stringify({
      loggedIn: true,
      authMethod: 'claude.ai',
      email: 'a@b.co',
      subscriptionType: 'team'
    })
    expect(parseAuthStatus(out)).toEqual({ loggedIn: true, account: 'a@b.co', plan: 'team' })
  })

  it('treats unreadable auth output as unknown, not signed out', () => {
    expect(parseAuthStatus('error: something')).toEqual({
      loggedIn: null,
      account: null,
      plan: null
    })
  })
})

describe('shell env', () => {
  it('extracts PATH between markers and ignores profile noise', () => {
    expect(parseShellPath('Welcome!\n__FORGE_PATH__/a:/b__FORGE_PATH__')).toBe('/a:/b')
    expect(parseShellPath('no markers')).toBeNull()
  })

  it('merges PATH entries without duplicates, keeping order', () => {
    expect(mergePath('/a:/b', '/b:/c', undefined)).toBe('/a:/b:/c')
  })
})

describe('bundled locations', () => {
  it('picks the newest editor extension by version, not by name order', () => {
    const dirs = [
      'openai.chatgpt-26.900.1-darwin-arm64',
      'openai.chatgpt-26.1201.41126-darwin-arm64',
      'other.ext-1.0.0'
    ]
    expect(newestExtensionDir(dirs, 'openai.chatgpt-')).toBe(
      'openai.chatgpt-26.1201.41126-darwin-arm64'
    )
    expect(newestExtensionDir(['other.ext-1.0.0'], 'openai.chatgpt-')).toBeNull()
  })
})

describe('model picker', () => {
  it('lists Claude models as usable only when Claude Code is signed in', () => {
    const ready = claudeOptions({
      id: 'claude',
      installed: true,
      path: '/x',
      version: '1',
      loggedIn: true,
      account: null,
      plan: null
    })
    expect(ready.every((m) => m.available && m.family === 'claude')).toBe(true)
    const missing = claudeOptions({ id: 'claude', installed: false })
    expect(missing[0]).toMatchObject({
      available: false,
      note: 'Set up Claude in Settings › AI to use these models'
    })
  })

  it('maps Codex model/list to GPT entries and drops hidden ones', () => {
    const opts = gptOptions([
      { id: 'gpt-6-luna', displayName: 'GPT-6-Luna', hidden: false },
      { id: 'internal', displayName: 'Internal', hidden: true }
    ])
    expect(opts).toEqual([
      {
        id: 'gpt-6-luna',
        label: 'GPT-6-Luna',
        family: 'gpt',
        agent: 'codex',
        available: true,
        note: null
      }
    ])
  })
})

describe('resuming a saved Claude conversation', async () => {
  const { hasSavedSession } = await import('./claude/sessions')
  const { mkdtemp, mkdir, writeFile } = await import('fs/promises')
  const { tmpdir } = await import('os')
  const { join } = await import('path')

  it('resumes only a conversation Claude still has', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-claude-'))
    await mkdir(join(dir, 'projects', '-Users-me-site'), { recursive: true })
    const id = '0f1e2d3c-4b5a-6978-8a9b-0c1d2e3f4a5b'
    await writeFile(join(dir, 'projects', '-Users-me-site', `${id}.jsonl`), '{}\n')
    expect(hasSavedSession(id, { CLAUDE_CONFIG_DIR: dir })).toBe(true)
    expect(
      hasSavedSession('11111111-2222-3333-4444-555555555555', { CLAUDE_CONFIG_DIR: dir })
    ).toBe(false)
    expect(hasSavedSession('../../etc/passwd', { CLAUDE_CONFIG_DIR: dir })).toBe(false)
  })
})
