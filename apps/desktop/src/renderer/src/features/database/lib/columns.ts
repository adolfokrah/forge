import type { DbRows } from '@shared/models'

/** One column of a table's rows. */
export type Column = DbRows['columns'][number]

/** A sensible starting width from the column's type and name. */
export function defaultWidth(c: Column): number {
  if (/bool/.test(c.type)) return 90
  if (/timestamp|date|time/.test(c.type)) return 190
  if (/int|numeric|real|double|decimal|money/.test(c.type)) return 110
  if (c.type === 'uuid' || c.name === 'id') return 150
  if (/json/.test(c.type)) return 240
  if (/email|url|image|title|name/i.test(c.name)) return 200
  return 170
}

/** Where a table's column widths are remembered. */
export const widthsKey = (table: string): string => `forge.db.cols:${table}`
