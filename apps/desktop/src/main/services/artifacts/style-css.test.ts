import { describe, expect, it } from 'vitest'
import { COLOUR, GOOGLE_FONTS, VAR_NAME, rootBlock, varsOf } from './style-css'

describe('style-css', () => {
  it('lists the Google fonts by family', () => {
    expect(GOOGLE_FONTS).toContain('Inter')
    expect(GOOGLE_FONTS.every((f) => typeof f === 'string')).toBe(true)
  })

  it('takes variable names that start with -- and are at most 42 long', () => {
    expect(VAR_NAME.test('--brand')).toBe(true)
    expect(VAR_NAME.test('--R-btn-2')).toBe(true)
    expect(VAR_NAME.test(`--${'a'.repeat(40)}`)).toBe(true)
    expect(VAR_NAME.test(`--${'a'.repeat(41)}`)).toBe(false)
    expect(VAR_NAME.test('--')).toBe(false)
    expect(VAR_NAME.test('brand')).toBe(false)
    expect(VAR_NAME.test('--a;b')).toBe(false)
  })

  it('knows colour values', () => {
    for (const c of ['#fff', '#FFAA00', '#11223344', 'rgb(0,0,0)', 'oklch(0.7 0.1 30)'])
      expect(COLOUR.test(c)).toBe(true)
    for (const c of ['#ff', '#123456789', 'red', '16px', '"Inter", sans-serif'])
      expect(COLOUR.test(c)).toBe(false)
  })

  describe('rootBlock', () => {
    it('finds the inside of the first :root block', () => {
      const css = 'body{}\n:root {\n --a: 1px;\n}\n:root{--b:2px}'
      const b = rootBlock(css)!
      expect(css.slice(b.start, b.end)).toBe('\n --a: 1px;\n')
    })

    it('is null without a :root block, or when it never closes', () => {
      expect(rootBlock('')).toBeNull()
      expect(rootBlock('body { color: red }')).toBeNull()
      expect(rootBlock(':root { --a: 1px;')).toBeNull()
    })

    it('handles an empty block', () => {
      expect(rootBlock(':root{}')).toEqual({ start: 6, end: 6 })
    })
  })

  describe('varsOf', () => {
    it('reads the variables of the first :root block, trimmed', () => {
      const css = ':root {\n  --brand:  #f04438 ; /* tags */\n  --font: "Geist", sans-serif;\n}\n'
      expect([...varsOf(css)]).toEqual([
        ['--brand', '#f04438'],
        ['--font', '"Geist", sans-serif']
      ])
    })

    it('ignores variables outside :root and ones without a semicolon', () => {
      expect([...varsOf(':root{--a:1px;--b:2px}\n.x{--c:3px;}')]).toEqual([['--a', '1px']])
    })

    it('is empty for no :root block, or an empty one', () => {
      expect(varsOf('').size).toBe(0)
      expect(varsOf('.x{--a:1px;}').size).toBe(0)
      expect(varsOf(':root{}').size).toBe(0)
    })

    it('keeps the last value of a variable set twice', () => {
      expect(varsOf(':root{--a:1px;--a:2px;}').get('--a')).toBe('2px')
    })
  })
})
