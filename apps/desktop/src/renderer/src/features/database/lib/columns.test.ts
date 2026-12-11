import { describe, expect, it } from 'vitest'
import { defaultWidth, widthsKey, type Column } from './columns'

const col = (name: string, type: string): Column => ({ name, type, masked: false }) as Column

describe('defaultWidth', () => {
  it('picks a width from type and name', () => {
    expect(defaultWidth(col('done', 'boolean'))).toBe(90)
    expect(defaultWidth(col('at', 'timestamp with time zone'))).toBe(190)
    expect(defaultWidth(col('n', 'integer'))).toBe(110)
    expect(defaultWidth(col('id', 'text'))).toBe(150)
    expect(defaultWidth(col('data', 'jsonb'))).toBe(240)
    expect(defaultWidth(col('email', 'text'))).toBe(200)
    expect(defaultWidth(col('note', 'text'))).toBe(170)
  })
})

describe('widthsKey', () => {
  it('names the stored widths per table', () => {
    expect(widthsKey('p:public.t')).toBe('forge.db.cols:p:public.t')
  })
})
