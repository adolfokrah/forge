import { describe, expect, it } from 'vitest'
import { lastOpened, projectCount, tildePath } from './project-list'

describe('project list', () => {
  it('writes the home folder as ~', () => {
    expect(tildePath('/Users/ama/Forge Projects/shop')).toBe('~/Forge Projects/shop')
    expect(tildePath('/home/ama/Forge Projects')).toBe('~/Forge Projects')
    expect(tildePath('C:\\Users\\ama\\Forge Projects')).toBe('~\\Forge Projects')
    expect(tildePath('/opt/site')).toBe('/opt/site')
  })

  it('says when a project was last opened', () => {
    const now = new Date(2026, 11, 15, 12)
    expect(lastOpened(new Date(2026, 11, 15, 8).toISOString(), now)).toBe('Today')
    expect(lastOpened(new Date(2026, 11, 14, 23).toISOString(), now)).toBe('Yesterday')
    expect(lastOpened(new Date(2026, 11, 12, 9).toISOString(), now)).toBe('3d ago')
    expect(lastOpened(new Date(2026, 11, 1, 9).toISOString(), now)).toBe('2w ago')
  })

  it('counts projects', () => {
    expect(projectCount(1)).toBe('1 project')
    expect(projectCount(4)).toBe('4 projects')
  })
})
