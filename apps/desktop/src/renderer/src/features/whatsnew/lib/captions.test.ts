import { describe, expect, it } from 'vitest'
import { CAPTIONS, captionAt } from './captions'

describe('captionAt', () => {
  const cues = [
    { at: 0, text: 'one' },
    { at: 2, text: 'two' }
  ]
  it('shows the cue whose time has come', () => {
    expect(captionAt(cues, 0)).toBe('one')
    expect(captionAt(cues, 1.9)).toBe('one')
    expect(captionAt(cues, 2)).toBe('two')
    expect(captionAt(cues, 99)).toBe('two')
  })
  it('has captions for every slide, in time order, starting at 0', () => {
    for (const list of Object.values(CAPTIONS)) {
      expect(list[0].at).toBe(0)
      expect(list.map((c) => c.at)).toEqual([...list.map((c) => c.at)].sort((a, b) => a - b))
    }
  })
})
