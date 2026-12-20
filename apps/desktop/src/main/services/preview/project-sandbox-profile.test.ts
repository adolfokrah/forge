import { describe, expect, it } from 'vitest'
import { projectSandboxProfile } from './project-sandbox-profile'

const home = '/Users/me'
const profile = projectSandboxProfile({
  cwd: '/Users/me/Desktop/shop',
  keep: [],
  otherProjects: ['/Users/me/Forge/projects/blog'],
  appNames: ['shop', '../escape'],
  home
})

describe('projectSandboxProfile', () => {
  it('shuts out keys, logins, shell files and other projects, for reading and writing', () => {
    const deny = profile.split('\n').find((l) => l.startsWith('(deny file-read* file-write*'))!
    for (const p of [
      '/Users/me/.ssh',
      '/Users/me/.zshrc',
      '/Users/me/.claude',
      '/Users/me/Forge/projects/blog'
    ])
      expect(deny).toContain(`"${p}"`)
  })

  it('leaves out a shut-out folder that holds the project', () => {
    expect(profile).not.toContain('(subpath "/Users/me/Desktop")')
  })

  it('opens the project and its own app data folder, nothing else there', () => {
    const allow = profile.split('\n').find((l) => l.startsWith('(allow file-read* file-write*'))!
    expect(allow).toContain('"/Users/me/Desktop/shop"')
    expect(allow).toContain('"/Users/me/Library/Application Support/shop"')
    expect(allow).not.toContain('escape')
  })

  it('never lets a command add a login item', () => {
    expect(profile.trim().split('\n').at(-1)).toContain('/Users/me/Library/LaunchAgents')
  })
})
