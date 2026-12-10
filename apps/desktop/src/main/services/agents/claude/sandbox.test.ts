import { describe, expect, it } from 'vitest'
import { sandboxSettings } from './sandbox'
import { blockedFor } from '../sandbox-paths'

describe('Claude sandbox', () => {
  it('is off in Skip, on in Always ask and Auto', () => {
    expect(sandboxSettings('skip', '/u/Forge/projects/shop', [])).toBeNull()
    const ask = sandboxSettings('ask', '/u/Forge/projects/shop', []) as {
      sandbox: { enabled: boolean; autoAllowBashIfSandboxed: boolean }
    }
    expect(ask.sandbox.enabled).toBe(true)
    expect(ask.sandbox.autoAllowBashIfSandboxed).toBe(false)
    const auto = sandboxSettings('auto', '/u/Forge/projects/shop', []) as typeof ask
    expect(auto.sandbox.autoAllowBashIfSandboxed).toBe(true)
  })

  it('blocks keys and other projects for commands and for Claude’s own tools', () => {
    const s = sandboxSettings('auto', '/u/Forge/projects/shop', ['/u/Forge/projects/blog']) as {
      sandbox: { filesystem: { denyRead: string[]; allowRead: string[]; allowWrite: string[] } }
      permissions: { deny: string[] }
    }
    expect(s.sandbox.filesystem.denyRead).toEqual(
      expect.arrayContaining(['~/.ssh', '~/.codex', '/u/Forge/projects/blog'])
    )
    expect(s.sandbox.filesystem.allowWrite).toContain('~/.npm')
    expect(s.permissions.deny).toEqual(
      expect.arrayContaining(['Read(~/.ssh/**)', 'Read(//u/Forge/projects/blog/**)'])
    )
  })
})

describe('blocked folders', () => {
  it('never include a folder that holds the project or Forge’s skills', () => {
    const home = '/Users/a'
    const inDocs = blockedFor('/Users/a/Documents/site', [], [], home)
    expect(inDocs).not.toContain('~/Documents')
    expect(inDocs).toContain('~/Desktop')
    const devSkills = blockedFor(
      '/Users/a/Forge/projects/x',
      [],
      ['/Users/a/Desktop/forge/skills'],
      home
    )
    expect(devSkills).not.toContain('~/Desktop')
  })
})
