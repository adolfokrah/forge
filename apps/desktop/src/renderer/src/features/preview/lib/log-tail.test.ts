import { describe, expect, it } from 'vitest'
import { logTail } from './log-tail'

describe('logTail', () => {
  it('keeps the last non-empty lines', () => {
    expect(logTail(['a', '', 'b', 'c', ' ', 'd', 'e'], 3)).toEqual(['c', 'd', 'e'])
    expect(logTail([])).toEqual([])
  })
})
