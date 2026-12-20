import { describe, expect, it } from 'vitest'
import { chipIcon, chipLabel, chipMeta, splitSent } from './sent'

describe('sent attachments', () => {
  it('shows three pictures, counts the rest, and chips the others', () => {
    const img = (n: number): { kind: 'file'; name: string; preview: string } => ({
      kind: 'file' as const,
      name: `${n}.jpg`,
      preview: `data:${n}`
    })
    const r = splitSent([
      img(1),
      { kind: 'file', name: 'price-list.pdf', preview: null },
      img(2),
      img(3),
      img(4),
      img(5),
      { kind: 'link', url: 'https://www.glossier.com/' }
    ])
    expect(r.images.map((i) => i.name)).toEqual(['1.jpg', '2.jpg', '3.jpg'])
    expect(r.more).toBe(2)
    expect(r.chips.map(chipLabel)).toEqual(['price-list.pdf', 'glossier.com'])
    expect(r.chips.map(chipMeta)).toEqual(['PDF', 'Website'])
  })

  it('shows a Design frame and element as chips, not as big pictures', () => {
    const r = splitSent([
      { kind: 'pick', name: 'Hero · Warm', meta: 'From Design', preview: null, from: 'frame' },
      {
        kind: 'pick',
        name: 'button “Add to bag”',
        meta: 'From Design',
        preview: null,
        from: 'element'
      }
    ])
    expect(r.images).toEqual([])
    expect(r.chips.map(chipLabel)).toEqual(['Hero · Warm', 'button “Add to bag”'])
    expect(r.chips.map(chipIcon)).toEqual(['layout', 'inspect'])
    expect(r.chips.map(chipMeta)).toEqual(['From Design', 'From Design'])
  })

  it('shows a marked-up preview and a preview pick as chips, not pictures', () => {
    const r = splitSent([
      {
        kind: 'pick',
        name: 'Marked-up preview',
        meta: 'From the preview',
        preview: 'data:1',
        from: 'drawing'
      },
      {
        kind: 'pick',
        name: 'h1 “Menu”',
        meta: 'From the preview',
        preview: 'data:2',
        from: 'element'
      }
    ])
    expect(r.images).toEqual([])
    expect(r.chips.map(chipIcon)).toEqual(['edit', 'inspect'])
    expect(r.chips.map(chipMeta)).toEqual(['From the preview', 'From the preview'])
  })
})
