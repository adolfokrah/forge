import { describe, expect, it } from 'vitest'
import type { ArtifactFrame } from '@shared/models'
import { groupLabels, noteNumbers } from './board-marks'

const frame = (
  id: string,
  group: string,
  x: number,
  y: number,
  notes: string[] = []
): ArtifactFrame => ({
  id,
  name: id,
  size: 'desktop',
  group,
  x,
  y,
  w: 100,
  h: 100,
  notes: notes.map((n) => ({ id: n, kind: 'comment', x: 0, y: 0, text: n })),
  build: null,
  version: 1,
  page: 'page-1'
})

describe('groupLabels', () => {
  it('labels each group at its top-left frame', () => {
    const labels = groupLabels([
      frame('a', 'Split panels', 300, 0),
      frame('b', 'Split panels', 0, 200),
      frame('c', 'Pricing', 0, 900)
    ])
    expect(labels).toEqual([
      { group: 'Split panels', x: 0, y: 0 },
      { group: 'Pricing', x: 0, y: 900 }
    ])
  })
  it('skips a lone frame named like its group, and frames with no group', () => {
    expect(groupLabels([frame('Alpha', 'Alpha', 0, 0), frame('b', ' ', 0, 0)])).toEqual([])
  })
})

describe('noteNumbers', () => {
  it('numbers notes across the page', () => {
    expect(
      noteNumbers([frame('a', 'g', 0, 0, ['n1', 'n2']), frame('b', 'g', 0, 0, ['n3'])])
    ).toEqual({
      n1: 1,
      n2: 2,
      n3: 3
    })
  })
})
