import { describe, expect, it } from 'vitest'
import { chipIcon, chipLabel, splitSent } from './sent'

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
  })

  it('shows a Design frame and element as tags, never as pictures', () => {
    const r = splitSent([
      { kind: 'pick', name: 'Hero · Warm', from: 'frame' },
      { kind: 'pick', name: 'button “Add to bag”', from: 'element' }
    ])
    expect(r.images).toEqual([])
    expect(r.chips.map(chipLabel)).toEqual(['Hero · Warm', 'button “Add to bag”'])
    expect(r.chips.map(chipIcon)).toEqual(['layout', 'inspect'])
  })
})
