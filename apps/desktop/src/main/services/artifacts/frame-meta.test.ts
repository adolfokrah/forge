import { describe, expect, it } from 'vitest'
import { FRAME_ID, SIZES, frameMeta, toFrame } from './frame-meta'

describe('FRAME_ID', () => {
  it('takes lower-case letters, digits and dashes, not starting with a dash', () => {
    expect(FRAME_ID.test('hero-2')).toBe(true)
    expect(FRAME_ID.test('9lives')).toBe(true)
    expect(FRAME_ID.test('-hero')).toBe(false)
    expect(FRAME_ID.test('Hero')).toBe(false)
    expect(FRAME_ID.test('../x')).toBe(false)
    expect(FRAME_ID.test('')).toBe(false)
  })

  it('allows up to 81 characters', () => {
    expect(FRAME_ID.test('a'.repeat(81))).toBe(true)
    expect(FRAME_ID.test('a'.repeat(82))).toBe(false)
  })
})

describe('frameMeta', () => {
  it('reads every attribute of the first line', () => {
    expect(
      frameMeta('<!-- frame name=" Hero " size="tablet" group="G" page="Pricing" height="900" -->')
    ).toEqual({ name: 'Hero', size: 'tablet', group: 'G', page: 'Pricing', height: 900 })
  })

  it('is empty without a frame comment', () => {
    expect(frameMeta('')).toEqual({})
    expect(frameMeta('<!-- component name="x" -->')).toEqual({})
  })

  it('ignores a frame comment after the first 4000 characters', () => {
    expect(frameMeta(' '.repeat(4000) + '<!-- frame name="Late" -->')).toEqual({})
  })

  it('drops an unknown size and empty attributes', () => {
    expect(frameMeta('<!-- frame size="watch" name="" group="  " -->')).toEqual({
      name: undefined,
      size: undefined,
      group: undefined,
      page: undefined,
      height: undefined
    })
  })

  it('accepts heights from 200 to 6000 only', () => {
    const h = (v: string): number | undefined => frameMeta(`<!-- frame height="${v}" -->`).height
    expect(h('200')).toBe(200)
    expect(h('6000')).toBe(6000)
    expect(h('199')).toBeUndefined()
    expect(h('6001')).toBeUndefined()
    expect(h('tall')).toBeUndefined()
  })

  it('cuts long values: name and group to 80, page to 60', () => {
    const long = 'x'.repeat(100)
    const m = frameMeta(`<!-- FRAME NAME="${long}" group="${long}" page="${long}" -->`)
    expect(m.name).toHaveLength(80)
    expect(m.group).toHaveLength(80)
    expect(m.page).toHaveLength(60)
  })
})

describe('toFrame', () => {
  const at = { x: 1, y: 2, notes: [], build: null }

  it('fills in defaults from the id and size', () => {
    expect(toFrame('pricing-page', {}, at, 5)).toEqual({
      id: 'pricing-page',
      page: 'page-1',
      name: 'Pricing page',
      size: 'desktop',
      group: 'Ideas',
      x: 1,
      y: 2,
      w: SIZES.desktop.w,
      h: SIZES.desktop.h,
      notes: [],
      build: null,
      version: 5
    })
  })

  it('takes the board entry’s page, size and fixed over the defaults', () => {
    const f = toFrame(
      'a',
      { size: 'phone', height: 1200, name: 'A', group: 'G' },
      { ...at, page: 'p', w: 500, h: 700, fixed: true },
      0,
      'home'
    )
    expect(f).toMatchObject({ page: 'p', name: 'A', group: 'G', w: 500, h: 700, fixed: true })
  })

  it('uses the first line’s height before one is measured, and the given first page', () => {
    const f = toFrame('a', { size: 'phone', height: 1200 }, at, 0, 'home')
    expect(f).toMatchObject({ page: 'home', w: SIZES.phone.w, h: 1200 })
    expect(f).not.toHaveProperty('fixed')
  })
})
