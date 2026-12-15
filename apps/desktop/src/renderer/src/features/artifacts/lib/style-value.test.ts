import { describe, expect, it } from 'vitest'
import { convertSize, firstFont, splitSize, toHex } from './style-value'

describe('style values', () => {
  it('reads hex colours for the picker', () => {
    expect(toHex('#AbC')).toBe('#AAbbCC')
    expect(toHex('#123456')).toBe('#123456')
    expect(toHex('rgb(1,2,3)')).toBeNull()
  })
  it('splits sizes into number and unit', () => {
    expect(splitSize('1.5rem')).toEqual({ n: '1.5', unit: 'rem' })
    expect(splitSize('12')).toEqual({ n: '12', unit: '' })
    expect(splitSize('calc(1px + 2px)')).toBeNull()
  })
  it('converts between px, rem and em, and keeps other numbers', () => {
    expect(convertSize(1.5, 'rem', 'px')).toBe('24px')
    expect(convertSize(24, 'px', 'rem')).toBe('1.5rem')
    expect(convertSize(50, '%', 'vw')).toBe('50vw')
  })
  it('finds the first font of a stack', () => {
    expect(firstFont('"Geist", sans-serif')).toBe('Geist')
  })
})
