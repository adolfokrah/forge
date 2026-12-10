import { describe, expect, it } from 'vitest'
import { otherFolders } from '../sandbox-paths'
import { permissionProfiles } from './permissions'

describe('Codex permission profiles', () => {
  const config = permissionProfiles('forge', '/u/Forge/projects/shop', [
    '/u/Forge/projects/other'
  ]) as {
    default_permissions: string
    permissions: Record<
      string,
      { filesystem: Record<string, unknown>; network: { enabled: boolean } }
    >
  }
  const build = config.permissions['forge'].filesystem
  const plan = config.permissions['forge-plan'].filesystem

  it('selects the profile asked for', () => {
    expect(config.default_permissions).toBe('forge')
    expect(permissionProfiles('forge-plan', '/u/Forge/projects/shop', []).default_permissions).toBe(
      'forge-plan'
    )
  })

  it('keeps keys, logins, personal folders and other projects out of reach', () => {
    for (const p of ['~/.ssh', '~/.aws', '~/.codex', '~/Desktop', '~/Library/Application Support'])
      expect(build[p]).toBe('deny')
    expect(build['/u/Forge/projects/other']).toBe('deny')
    expect(build[':root']).toBe('read')
    expect(build['~/.config/git']).toBe('read')
  })

  it('writes only the project, temp and package caches when building; nothing when planning', () => {
    expect(build[':workspace_roots']).toEqual({
      '.': 'write',
      '.git': 'read',
      '.codex': 'read',
      '.agents': 'read'
    })
    expect(build['~/.npm']).toBe('write')
    expect(build[':tmpdir']).toBe('write')
    expect(Object.values(plan).filter((v) => v === 'write')).toEqual([])
    expect((plan[':workspace_roots'] as Record<string, string>)['.']).toBe('read')
    expect(config.permissions['forge-plan'].network.enabled).toBe(false)
    expect(config.permissions['forge'].network.enabled).toBe(true)
  })

  it('blocks other projects but never the project itself or a folder above it', () => {
    expect(
      otherFolders('/u/Forge/projects/shop', [
        '/u/Forge/projects/shop',
        '/u/Forge/projects/blog',
        '/u/Forge/projects',
        '/u/Forge/projects/shop/packages/app'
      ])
    ).toEqual(['/u/Forge/projects/blog', '/u/Forge/projects/shop/packages/app'])
  })
})
