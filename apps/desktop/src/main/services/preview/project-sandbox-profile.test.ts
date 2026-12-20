import { describe, expect, it } from 'vitest'
import { projectSandboxProfile } from './project-sandbox-profile'

const home = '/Users/me'
const profile = projectSandboxProfile({
  cwd: '/Users/me/Desktop/shop',
  keep: [],
  otherProjects: ['/Users/me/Forge/projects/blog'],
  appData: ['/Users/me/Library/Application Support/shop'],
  forgeFiles: ['/Users/me/Forge/forge.db', '/Users/me/Forge/forge.json'],
  home
})
const lines = profile.split('\n')
const line = (start: string): string => lines.find((l) => l.startsWith(start)) ?? ''

describe('projectSandboxProfile', () => {
  it("lets a saved version's preview write only its project's build caches", () => {
    const version = projectSandboxProfile({
      cwd: '/Users/me/Forge/previews/p1/abc',
      keep: ['/Users/me/Desktop/shop'],
      otherProjects: [],
      appData: [],
      forgeFiles: [],
      home
    })
    const allow = version.split('\n').find((l) => l.startsWith('(allow file-write*'))!
    expect(allow).toContain('"/Users/me/Desktop/shop/node_modules/.vite"')
    expect(allow).toContain('"/Users/me/Desktop/shop/node_modules/.cache"')
    expect(allow).not.toContain('(subpath "/Users/me/Desktop/shop")')
  })

  it('shuts out keys, logins, shell files and other projects, for reading and writing', () => {
    const deny = line('(deny file-read* file-write*')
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

  it('writes only to the project, caches, temp, dev tools and its own app data', () => {
    expect(lines).toContain('(deny file-write*)')
    const allow = line('(allow file-write*')
    expect(allow).toContain('"/Users/me/Desktop/shop"')
    expect(allow).toContain('"/Users/me/.npm"')
    expect(allow).toContain('"/private/tmp"')
    expect(allow).toContain('"/Users/me/Library/Application Support/shop"')
    expect(allow).not.toContain('.gitconfig')
    expect(allow).not.toContain('"/Users/me/Library/Preferences"')
  })

  it("never reads or writes Forge's own database and project index, last so nothing reopens them", () => {
    expect(lines.at(-1)).toBe(
      '(deny file-read* file-write* (subpath "/Users/me/Forge/forge.db") (subpath "/Users/me/Forge/forge.json"))'
    )
  })
})
