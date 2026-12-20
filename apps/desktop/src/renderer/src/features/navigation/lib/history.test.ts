import { describe, expect, it } from 'vitest'
import { EMPTY_HISTORY, HISTORY_LIMIT, canStep, step, visit, type Place } from './history'

const at = (page: Place['page'], projectId: string | null = null): Place => ({
  page,
  projectId,
  projectPage: null,
  settingsPage: null,
  returnTo: null
})
const all = (): boolean => true

describe('navigation history', () => {
  it('adds places in order and ignores the same place twice', () => {
    let h = visit(EMPTY_HISTORY, at('home'))
    h = visit(h, at('home'))
    h = visit(h, at('project', 'a'))
    expect(h.stack).toHaveLength(2)
    expect(h.index).toBe(1)
  })

  it('goes back and forward', () => {
    let h = visit(visit(visit(EMPTY_HISTORY, at('home')), at('project', 'a')), at('settings'))
    const back = step(h, -1, all)!
    expect(back.place.page).toBe('project')
    h = back.history
    expect(step(h, 1, all)!.place.page).toBe('settings')
    expect(canStep(h, 1, all)).toBe(true)
  })

  it('has nowhere to go at the ends', () => {
    const h = visit(EMPTY_HISTORY, at('home'))
    expect(step(h, -1, all)).toBeNull()
    expect(step(h, 1, all)).toBeNull()
  })

  it('drops what was ahead after going back and visiting somewhere new', () => {
    let h = visit(visit(visit(EMPTY_HISTORY, at('home')), at('projects')), at('settings'))
    h = step(h, -1, all)!.history
    h = visit(h, at('project', 'b'))
    expect(h.stack.map((p) => p.page)).toEqual(['home', 'projects', 'project'])
    expect(step(h, 1, all)).toBeNull()
  })

  it('skips places that are gone', () => {
    const h = visit(visit(visit(EMPTY_HISTORY, at('home')), at('project', 'gone')), at('settings'))
    const exists = (p: Place): boolean => p.projectId !== 'gone'
    expect(step(h, -1, exists)!.place.page).toBe('home')
  })

  it('keeps only the latest places', () => {
    let h = EMPTY_HISTORY
    for (let i = 0; i < HISTORY_LIMIT + 10; i++) h = visit(h, at('project', String(i)))
    expect(h.stack).toHaveLength(HISTORY_LIMIT)
    expect(h.stack[h.index].projectId).toBe(String(HISTORY_LIMIT + 9))
  })

  it('tells Settings opened from two different projects apart', () => {
    const settings = (projectId: string): Place => ({
      ...at('settings', projectId),
      settingsPage: 'skills',
      returnTo: 'project'
    })
    const h = visit(visit(EMPTY_HISTORY, settings('a')), settings('b'))
    expect(h.stack).toHaveLength(2)
  })
})
