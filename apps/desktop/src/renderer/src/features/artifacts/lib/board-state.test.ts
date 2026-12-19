import { describe, expect, it } from 'vitest'
import type { ArtifactFrame } from '@shared/models'
import { boardCursor, selectionBar } from './board-state'

const f = (id: string): ArtifactFrame =>
  ({
    id,
    name: id,
    size: 'desktop',
    group: '',
    x: 0,
    y: 0,
    w: 1,
    h: 1,
    notes: [],
    build: null,
    version: 1,
    page: 'p'
  }) as ArtifactFrame

describe('boardCursor', () => {
  it('grabs with the hand or Space, aims for placing tools', () => {
    expect(boardCursor('select', true)).toBe('grab')
    expect(boardCursor('note', false, true)).toBe('zoom-in')
    expect(boardCursor('select', false, true, true)).toBe('zoom-out')
    expect(boardCursor('hand', false)).toBe('grab')
    expect(boardCursor('note', false)).toBe('crosshair')
    expect(boardCursor('select', false)).toBe('default')
  })
})

describe('selectionBar', () => {
  it('shows one frame’s bar, several frames’ bar, or none while dragging', () => {
    expect(selectionBar(f('a'), [f('a')], {}, null)).toBe('one')
    expect(selectionBar(null, [f('a'), f('b')], {}, null)).toBe('many')
    expect(selectionBar(f('a'), [f('a')], { a: {} }, null)).toBeNull()
    expect(selectionBar(f('a'), [f('a')], {}, { x: 0, y: 0, w: 1, h: 1 })).toBeNull()
  })
})
