import { describe, expect, it } from 'vitest'
import { dropPage, pageGroups, shiftPage } from './pages'

const page = (
  id: string,
  name: string,
  route?: string
): { id: string; name: string; route?: string; count: number } => ({
  id,
  name,
  route,
  count: 0
})
const pages = [
  page('page-1', 'Ideas'),
  page('site-style', 'Site style'),
  page('later', 'Later', '/pricing'),
  page('components', 'Components')
]

describe('pageGroups', () => {
  it('splits the person’s pages from Forge’s', () => {
    const { yours, forge } = pageGroups(pages, '')
    expect(yours.map((p) => p.id)).toEqual(['page-1', 'later'])
    expect(forge.map((p) => p.id)).toEqual(['site-style', 'components'])
  })
  it('finds pages by name or site address', () => {
    expect(pageGroups(pages, 'IDE').yours.map((p) => p.id)).toEqual(['page-1'])
    expect(pageGroups(pages, 'pric').yours.map((p) => p.id)).toEqual(['later'])
    expect(pageGroups(pages, 'comp').forge.map((p) => p.id)).toEqual(['components'])
  })
})

describe('dropPage', () => {
  it('puts the dragged page in the place of the one it is dropped on', () => {
    expect(dropPage(['a', 'b', 'c'], 'c', 'a')).toEqual(['c', 'a', 'b'])
  })
  it('does nothing on itself', () => {
    expect(dropPage(['a', 'b'], 'a', 'a')).toBeNull()
  })
})

describe('shiftPage', () => {
  const ids = ['page-1', 'site-style', 'later', 'components', 'x']
  it('swaps with the next of the person’s own pages, past Forge’s', () => {
    expect(shiftPage(ids, 'page-1', 1)).toEqual([
      'later',
      'site-style',
      'page-1',
      'components',
      'x'
    ])
    expect(shiftPage(ids, 'x', -1)).toEqual(['page-1', 'site-style', 'x', 'components', 'later'])
  })
  it('stops at the ends', () => {
    expect(shiftPage(ids, 'page-1', -1)).toBeNull()
    expect(shiftPage(ids, 'x', 1)).toBeNull()
  })
})
