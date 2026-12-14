import { describe, expect, it } from 'vitest'
import {
  COMPONENTS_PAGE,
  PAGE_ONE,
  STYLE_PAGE,
  SYSTEM_PAGES,
  homePage,
  isDefaultPageOne,
  isSystemName,
  pageId
} from './board-pages'

describe('board pages', () => {
  it('keeps Site style and Components for Forge', () => {
    expect(SYSTEM_PAGES).toEqual(['site-style', 'components'])
  })

  it('knows Forge’s own pages by name, whatever the case or spacing', () => {
    expect(isSystemName('Site style')).toBe(true)
    expect(isSystemName('  COMPONENTS ')).toBe(true)
    expect(isSystemName('Pricing')).toBe(false)
    expect(isSystemName('')).toBe(false)
  })

  it('finds the person’s first page, skipping Forge’s own', () => {
    expect(homePage([STYLE_PAGE, COMPONENTS_PAGE, PAGE_ONE])).toBe('page-1')
    expect(homePage([PAGE_ONE, { id: 'b', name: 'B' }])).toBe('page-1')
  })

  it('falls back to the first page when there are only Forge’s own', () => {
    expect(homePage([COMPONENTS_PAGE, STYLE_PAGE])).toBe('components')
  })

  it('falls back to Page 1 when the board has no pages yet', () => {
    expect(homePage([])).toBe('page-1')
  })

  it('tells its own Page 1 from one the person made', () => {
    expect(isDefaultPageOne(PAGE_ONE)).toBe(true)
    expect(isDefaultPageOne({ id: 'page-1', name: 'Page 1' })).toBe(true)
    expect(isDefaultPageOne({ id: 'page-1', name: 'Page 1', auto: false })).toBe(false)
    expect(isDefaultPageOne({ id: 'page-1', name: 'Ideas' })).toBe(false)
  })

  it('makes a page id from its name', () => {
    expect(pageId('Pricing & Plans!', [])).toBe('pricing-plans')
    expect(pageId('  --About us--  ', [])).toBe('about-us')
  })

  it('numbers an id that is taken', () => {
    const pages = [
      { id: 'pricing', name: 'Pricing' },
      { id: 'pricing-2', name: 'Pricing' }
    ]
    expect(pageId('Pricing', pages)).toBe('pricing-3')
  })

  it('uses "page" for a name with no letters or digits', () => {
    expect(pageId('!!!', [])).toBe('page')
    expect(pageId('', [{ id: 'page', name: 'x' }])).toBe('page-2')
  })

  it('cuts long names to 40 characters', () => {
    expect(pageId('a'.repeat(60), [])).toHaveLength(40)
  })
})
