import { describe, expect, it } from 'vitest'
import { arrange, moveTab } from './tab-order'

describe('arrange', () => {
  it('keeps the arranged order, adds new tabs last and drops closed ones', () => {
    expect(arrange(['code', 'site-1', 'history'], ['site-1', 'history', 'artifacts'])).toEqual([
      'site-1',
      'history',
      'artifacts'
    ])
    expect(arrange([], ['site-1', 'code'])).toEqual(['site-1', 'code'])
  })
})

describe('moveTab', () => {
  const order = ['a', 'b', 'c', 'd']
  it('moves a tab right, after the target', () => {
    expect(moveTab(order, 'a', 'c')).toEqual(['b', 'c', 'a', 'd'])
  })
  it('moves a tab left, before the target', () => {
    expect(moveTab(order, 'd', 'b')).toEqual(['a', 'd', 'b', 'c'])
  })
  it('leaves the order alone for unknown tabs or no move', () => {
    expect(moveTab(order, 'b', 'b')).toBe(order)
    expect(moveTab(order, 'x', 'b')).toBe(order)
  })
})
