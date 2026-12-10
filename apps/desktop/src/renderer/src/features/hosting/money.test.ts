import { describe, expect, it } from 'vitest'
import { dollars, ordinal } from './money'

describe('hosting price text', () => {
  it('writes ordinals', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101, 111].map(ordinal)).toEqual([
      '1st',
      '2nd',
      '3rd',
      '4th',
      '11th',
      '12th',
      '13th',
      '21st',
      '22nd',
      '23rd',
      '101st',
      '111th'
    ])
  })

  it('writes whole dollars without cents', () => {
    expect(dollars(300)).toBe('$3')
    expect(dollars(250)).toBe('$2.50')
    expect(dollars(0)).toBe('$0')
  })
})
