import { describe, expect, it } from 'vitest'
import {
  closedToolTabs,
  newFrameCount,
  shouldMarkFramesSeen,
  shouldOpenBoard,
  shownToolTabs,
  siteTabLabel,
  withToolTab,
  withoutToolTab
} from './project-tabs'

describe('newFrameCount', () => {
  it('is zero until something was seen', () => {
    expect(newFrameCount(5, null)).toBe(0)
    expect(newFrameCount(undefined, 2)).toBe(0)
  })
  it('counts frames since the last look', () => {
    expect(newFrameCount(5, 2)).toBe(3)
  })
})

describe('shouldMarkFramesSeen', () => {
  it('marks on first load, on the board, and when frames went away', () => {
    expect(shouldMarkFramesSeen(3, null, 'preview')).toBe(true)
    expect(shouldMarkFramesSeen(3, 1, 'artifacts')).toBe(true)
    expect(shouldMarkFramesSeen(1, 3, 'code')).toBe(true)
    expect(shouldMarkFramesSeen(4, 3, 'code')).toBe(false)
  })
})

describe('shouldOpenBoard', () => {
  const base = { replying: true, before: 2, frameCount: 3, tab: 'preview' as const }
  it('opens when a reply adds frames off the board', () => {
    expect(shouldOpenBoard(base)).toBe(true)
  })
  it('stays put otherwise', () => {
    expect(shouldOpenBoard({ ...base, replying: false })).toBe(false)
    expect(shouldOpenBoard({ ...base, before: undefined })).toBe(false)
    expect(shouldOpenBoard({ ...base, frameCount: 2 })).toBe(false)
    expect(shouldOpenBoard({ ...base, tab: 'artifacts' })).toBe(false)
  })
})

describe('tool tabs', () => {
  it('opens a tab in the row order, once', () => {
    expect(withToolTab(['code', 'history'], 'artifacts')).toEqual(['code', 'history', 'artifacts'])
    expect(withToolTab(['history'], 'code')).toEqual(['code', 'history'])
    expect(withToolTab(['code'], 'code')).toEqual(['code'])
  })
  it('closes a tab', () => {
    expect(withoutToolTab(['code', 'history'], 'code')).toEqual(['history'])
  })
  it('offers closed tabs, Analytics only while live', () => {
    expect(closedToolTabs(['code'], false)).toEqual(['history', 'artifacts'])
    expect(closedToolTabs(['code'], true)).toEqual(['history', 'artifacts', 'analytics'])
  })
  it('hides Analytics once the site is offline', () => {
    expect(shownToolTabs(['code', 'analytics'], false)).toEqual(['code'])
    expect(shownToolTabs(['code', 'analytics'], true)).toEqual(['code', 'analytics'])
  })
  it('names the site tab after the project', () => {
    expect(siteTabLabel('Forge')).toBe('Forge · Preview')
    expect(siteTabLabel(undefined)).toBe('Preview')
  })
})
