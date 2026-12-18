import { describe, expect, it } from 'vitest'
import { SANDBOX_EXEC, sandboxProfile, sandboxed } from './sandbox'

const HOME = '/Users/sam'
const places = {
  cwd: '/Users/sam/Desktop/shop',
  otherProjects: ['/Users/sam/Desktop/blog'],
  keep: ['/Users/sam/Library/Application Support/Forge/runtime/agents'],
  home: HOME
}

describe('OpenCode’s sandbox', () => {
  const profile = sandboxProfile(places)

  it('blocks keys, logins and other projects, but not the folders holding the project', () => {
    expect(profile).toContain('(subpath "/Users/sam/.ssh")')
    expect(profile).toContain('(subpath "/Users/sam/Desktop/blog")')
    expect(profile).not.toContain('(subpath "/Users/sam/Desktop")')
  })

  it('lets OpenCode read its program and its own folders', () => {
    const allowRead = profile.split('\n').find((l) => l.startsWith('(allow file-read*'))!
    expect(allowRead).toContain('Application Support/Forge/runtime/agents')
    expect(allowRead).toContain('/Users/sam/.config/opencode')
  })

  it('writes only in the project, caches, temp and OpenCode’s own folders', () => {
    const lines = profile.split('\n')
    expect(lines).toContain('(deny file-write*)')
    const allowWrite = lines.find((l) => l.startsWith('(allow file-write*'))!
    expect(allowWrite).toContain('"/Users/sam/Desktop/shop"')
    expect(allowWrite).toContain('"/Users/sam/.local/share/opencode"')
    expect(allowWrite).toContain('"/private/tmp"')
    expect(allowWrite).not.toContain('"/Users/sam")')
  })

  it('starts through sandbox-exec on macOS unless the person skips permissions', () => {
    expect(sandboxed('ask', places, '/bin/opencode', ['acp'], 'darwin')).toMatchObject({
      bin: SANDBOX_EXEC,
      args: ['-p', expect.any(String), '/bin/opencode', 'acp']
    })
    expect(sandboxed('skip', places, '/bin/opencode', ['acp'], 'darwin')).toBeNull()
    expect(sandboxed('auto', places, '/bin/opencode', ['acp'], 'linux')).toBeNull()
  })
})
