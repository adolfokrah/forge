import { describe, expect, it } from 'vitest'
import { hasToolTags, remuxArgs } from './render-tags-logic'

describe('render tags', () => {
  it("spots the video tool's tags", () => {
    const tagged = JSON.stringify({ format: { tags: { hyperframes_version: '0.10.46' } } })
    expect(hasToolTags(tagged)).toBe(true)
    expect(hasToolTags(JSON.stringify({ format: { tags: { title: 'Forge Motion' } } }))).toBe(false)
    expect(hasToolTags('not json')).toBe(false)
  })

  it('copies without re-encoding and drops the tags', () => {
    const args = remuxArgs('in.mp4', 'out.mp4', 'Launch')
    expect(args).toContain('copy')
    expect(args.join(' ')).toContain('-map_metadata -1')
    expect(args.join(' ')).toContain('title=Launch')
    expect(args.at(-1)).toBe('out.mp4')
  })
})
