import { describe, expect, it } from 'vitest'
import type { MotionVideo } from '@shared/models'
import { pickVideo } from './pick-video'

const v = (id: string): MotionVideo => ({ id, name: id, updatedAt: '', renders: [] })

describe('pickVideo', () => {
  it('keeps the picked video while it exists', () => {
    expect(pickVideo({ videos: [v('a'), v('b')], selected: 'b', known: null })).toBe('b')
  })

  it('falls back to the most recent one', () => {
    expect(pickVideo({ videos: [v('a'), v('b')], selected: 'gone', known: null })).toBe('a')
    expect(pickVideo({ videos: [], selected: null, known: null })).toBeNull()
  })

  it('opens a video that just appeared', () => {
    expect(pickVideo({ videos: [v('new'), v('a')], selected: 'a', known: new Set(['a']) })).toBe(
      'new'
    )
  })
})
