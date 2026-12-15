import { describe, expect, it } from 'vitest'
import type { Project } from '@shared/models'
import { listProjects, shortPath } from './project-list'

const p = (name: string, updatedAt: string, path = `/Users/ama/Forge/${name}`): Project =>
  ({ id: name, name, path, updatedAt, createdAt: updatedAt }) as Project

const all = [p('bakery', '2026-03-01'), p('Atlas', '2026-05-01'), p('cafe', '2026-04-01')]

describe('listProjects', () => {
  it('orders by last active, or by name', () => {
    expect(listProjects(all, '', 'recent').map((x) => x.name)).toEqual(['Atlas', 'cafe', 'bakery'])
    expect(listProjects(all, '', 'name').map((x) => x.name)).toEqual(['Atlas', 'bakery', 'cafe'])
  })

  it('finds by name or folder', () => {
    expect(listProjects(all, 'CAF', 'recent').map((x) => x.name)).toEqual(['cafe'])
    expect(listProjects(all, 'forge/bak', 'recent').map((x) => x.name)).toEqual(['bakery'])
  })

  it('shortens the home folder', () => {
    expect(shortPath('/Users/ama/Forge/cafe')).toBe('~/Forge/cafe')
  })
})
