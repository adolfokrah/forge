import { describe, expect, it } from 'vitest'
import type { Column } from './columns'
import { isQuietColumn, rowCount, rowRange } from './rows'

const rows = (n: number): Record<string, null>[] => Array.from({ length: n }, () => ({}))
const col = (name: string, type: string): Column => ({ name, type, masked: false })

describe('rowRange', () => {
  it('shows the rows on the page and the total', () => {
    expect(rowRange({ page: 0, pageSize: 50, total: 48, rows: rows(48) })).toBe('1–48 of 48')
    expect(rowRange({ page: 1, pageSize: 50, total: 60, rows: rows(10) })).toBe('51–60 of 60')
    expect(rowRange({ page: 0, pageSize: 50, total: 0, rows: [] })).toBe('0 rows')
  })
})

describe('rowCount', () => {
  it('counts rows', () => {
    expect(rowCount(1)).toBe('1 row')
    expect(rowCount(48)).toBe('48 rows')
  })
})

describe('isQuietColumn', () => {
  it('keeps words bright and ids, emails, dates quiet', () => {
    expect(isQuietColumn(col('id', 'integer'))).toBe(true)
    expect(isQuietColumn(col('email', 'text'))).toBe(true)
    expect(isQuietColumn(col('created_at', 'timestamp with time zone'))).toBe(true)
    expect(isQuietColumn(col('message', 'text'))).toBe(false)
  })
})
