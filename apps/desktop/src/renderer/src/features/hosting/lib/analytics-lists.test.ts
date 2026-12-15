import { describe, expect, it } from 'vitest'
import { countRows, shareRows } from './analytics-lists'

const rows = [
  { key: '/', visits: 200 },
  { key: '/about', visits: 50 },
  { key: '/x', visits: 10 }
]

describe('analytics lists', () => {
  it('sizes count bars against the biggest, up to the limit', () => {
    expect(countRows(rows, 2)).toEqual([
      { key: '/', label: '/', value: '200', width: 100, title: '200 · 77%' },
      { key: '/about', label: '/about', value: '50', width: 25, title: '50 · 19%' }
    ])
  })
  it('turns shares into percents of the whole', () => {
    const r = shareRows(rows, 3, (k) => k.toUpperCase())
    expect(r.map((x) => x.value)).toEqual(['77%', '19%', '4%'])
    expect(r[0]).toMatchObject({ label: '/', width: 77 })
  })
  it('handles nothing yet', () => {
    expect(shareRows([], 3)).toEqual([])
    expect(countRows([], 3)).toEqual([])
  })
})
