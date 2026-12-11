import { describe, expect, it } from 'vitest'
import { fmt } from './number-format'

describe('fmt', () => {
  it('goes compact from 10,000', () => {
    expect(fmt(9999)).toBe(new Intl.NumberFormat().format(9999))
    expect(fmt(12_000)).toBe(
      new Intl.NumberFormat(undefined, { notation: 'compact' }).format(12_000)
    )
  })
})
