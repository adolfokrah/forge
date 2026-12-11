import { describe, expect, it } from 'vitest'
import type { FigmaScreen } from '@shared/models'
import { MAX_ATTACHMENTS } from '@shared/constants'
import { countKinds, defaultKind, figmaDraft, filterScreens, togglePick } from './figma-screens'

const screen = (
  id: string,
  kind: FigmaScreen['kind'],
  over: Partial<FigmaScreen> = {}
): FigmaScreen => ({
  id,
  name: `Screen ${id}`,
  page: 'Page 1',
  width: 100,
  height: 100,
  kind,
  hint: null,
  ...over
})

const screens: FigmaScreen[] = [
  screen('a', 'phone'),
  screen('b', 'phone', { hint: 'Welcome back' }),
  screen('c', 'component')
]

describe('countKinds and defaultKind', () => {
  it('counts each kind and opens on the likeliest', () => {
    const counts = countKinds(screens)
    expect(counts).toEqual({ website: 0, phone: 2, other: 0, component: 1 })
    expect(defaultKind(counts)).toBe('phone')
    expect(defaultKind(countKinds([]))).toBe('website')
  })
})

describe('filterScreens', () => {
  it('shows the open tab without a search', () => {
    expect(filterScreens(screens, '', 'component').map((s) => s.id)).toEqual(['c'])
  })
  it('searches every kind by page, name and hint', () => {
    expect(filterScreens(screens, 'welcome', 'component').map((s) => s.id)).toEqual(['b'])
  })
})

describe('togglePick', () => {
  it('adds and removes', () => {
    expect(togglePick([], 'a')).toEqual(['a'])
    expect(togglePick(['a', 'b'], 'a')).toEqual(['b'])
  })
  it('stops at the attachment limit', () => {
    const full = Array.from({ length: MAX_ATTACHMENTS }, (_, i) => `s${i}`)
    expect(togglePick(full, 'new')).toBe(full)
  })
})

describe('figmaDraft', () => {
  it('keeps the picked screens in file order with the first picture', () => {
    expect(
      figmaDraft({ name: 'App', screens }, '/x.fig', ['c', 'a'], { a: 'pic-a', c: null })
    ).toEqual({
      path: '/x.fig',
      name: 'App',
      screens: [
        { id: 'a', name: 'Screen a' },
        { id: 'c', name: 'Screen c' }
      ],
      preview: 'pic-a'
    })
  })
})
