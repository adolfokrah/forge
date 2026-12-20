import { describe, expect, it } from 'vitest'
import {
  FRESH_PANE,
  hasOpenTabs,
  hasAppKind,
  paneClosingSite,
  siteAvailable,
  paneShowing,
  closedToolTabs,
  newFrameCount,
  shouldMarkFramesSeen,
  shownToolTabs,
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

describe('tool tabs', () => {
  it('opens a tab in the row order, once', () => {
    expect(withToolTab(['code', 'history'], 'artifacts')).toEqual(['artifacts', 'code', 'history'])
    expect(withToolTab(['history'], 'code')).toEqual(['code', 'history'])
    expect(withToolTab(['code'], 'code')).toEqual(['code'])
  })
  it('closes a tab', () => {
    expect(withoutToolTab(['code', 'history'], 'code')).toEqual(['history'])
  })
  it('offers closed tabs, Analytics only while live', () => {
    expect(closedToolTabs(['code'], false)).toEqual(['artifacts', 'history', 'motion'])
    expect(closedToolTabs(['code'], true)).toEqual(['artifacts', 'history', 'motion', 'analytics'])
  })
  it('hides Analytics once the site is offline', () => {
    expect(shownToolTabs(['code', 'analytics'], false)).toEqual(['code'])
    expect(shownToolTabs(['code', 'analytics'], true)).toEqual(['code', 'analytics'])
  })
  it('opens a new project with no tabs, not even the site’s', () => {
    expect(FRESH_PANE.openTools).toEqual([])
    expect(FRESH_PANE.siteClosed).toBe(true)
  })
})

describe('paneShowing', () => {
  it('adds the tab to the row and keeps lazy tabs mounted', () => {
    const p = paneShowing(FRESH_PANE, 'motion')
    expect(p.tab).toBe('motion')
    expect(p.openTools).toContain('motion')
    expect(p.motionOpened).toBe(true)
    const back = paneShowing(p, 'preview')
    expect(back.tab).toBe('preview')
    expect(back.openTools).toContain('motion')
    expect(back.motionOpened).toBe(true)
  })
})

describe('the site’s tab', () => {
  it('closes; the Preview gives way to a tool tab unless another browser tab is open', () => {
    const onPreview = { ...FRESH_PANE, tab: 'preview' as const, openTools: [] }
    expect(paneClosingSite(onPreview, false)).toMatchObject({ siteClosed: true, tab: 'preview' })
    expect(paneClosingSite({ ...onPreview, openTools: ['history'] }, false)).toMatchObject({
      tab: 'history'
    })
    expect(paneClosingSite(onPreview, true)).toMatchObject({ siteClosed: true, tab: 'preview' })
  })

  it('shows for websites, and for video projects only once a site runs', () => {
    expect(siteAvailable(undefined, undefined)).toBe(true)
    expect(siteAvailable('web', 'stopped')).toBe(true)
    expect(siteAvailable('motion', 'stopped')).toBe(false)
    expect(siteAvailable('motion', undefined)).toBe(false)
    expect(siteAvailable('motion', 'running')).toBe(true)
    expect(siteAvailable('design', 'stopped')).toBe(false)
    expect(siteAvailable('mobile', 'stopped')).toBe(true)
  })
})

describe('hasAppKind', () => {
  it('is false for design and video projects, true for websites and mobile apps', () => {
    expect(hasAppKind('design')).toBe(false)
    expect(hasAppKind('motion')).toBe(false)
    expect(hasAppKind(undefined)).toBe(true)
    expect(hasAppKind('mobile')).toBe(true)
  })
})

describe('hasOpenTabs', () => {
  it('is false for a new project, true once a tab or the site is open', () => {
    expect(hasOpenTabs(FRESH_PANE)).toBe(false)
    expect(hasOpenTabs({ ...FRESH_PANE, openTools: ['code'] })).toBe(true)
    expect(hasOpenTabs({ ...FRESH_PANE, siteClosed: false })).toBe(true)
  })
})
