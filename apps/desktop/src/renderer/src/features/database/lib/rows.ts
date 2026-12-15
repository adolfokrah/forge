import type { DbRows } from '@shared/models'
import type { Column } from './columns'

/** "1–13 of 48": the rows on this page and the total. */
export function rowRange(data: Pick<DbRows, 'page' | 'pageSize' | 'total' | 'rows'>): string {
  if (!data.total) return '0 rows'
  const first = data.page * data.pageSize + 1
  return `${first}–${first + data.rows.length - 1} of ${data.total}`
}

/** "48 rows". */
export const rowCount = (n: number): string => `${n} row${n === 1 ? '' : 's'}`

/** Columns shown quieter (faint): ids, emails, numbers and dates; the words stay bright. */
export function isQuietColumn(c: Column): boolean {
  return (
    c.name === 'id' ||
    /email/i.test(c.name) ||
    /timestamp|date|time|uuid/.test(c.type) ||
    /^(int|bigint|smallint|serial|bigserial)/.test(c.type)
  )
}
