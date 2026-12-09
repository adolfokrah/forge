import { describe, expect, it } from 'vitest'
import { changeMarkers, diffLines, markersFor, splitLines } from './line-diff'

const L = (s: string): string[] => splitLines(s)

describe('diffLines', () => {
  it('finds nothing in equal files', () => {
    expect(diffLines(L('a\nb\nc'), L('a\nb\nc'))).toEqual([])
  })

  it('finds added, changed and deleted runs', () => {
    expect(diffLines(L('a\nb\nc\nd'), L('a\nX\nc\nd\ne'))).toEqual([
      { oldStart: 1, oldCount: 1, newStart: 1, newCount: 1 },
      { oldStart: 4, oldCount: 0, newStart: 4, newCount: 1 }
    ])
    expect(diffLines(L('a\nb\nc'), L('a\nc'))).toEqual([
      { oldStart: 1, oldCount: 1, newStart: 1, newCount: 0 }
    ])
  })

  it('handles empty files on either side', () => {
    expect(diffLines([], L('a\nb'))).toEqual([
      { oldStart: 0, oldCount: 0, newStart: 0, newCount: 2 }
    ])
    expect(diffLines(L('a\nb'), [])).toEqual([
      { oldStart: 0, oldCount: 2, newStart: 0, newCount: 0 }
    ])
  })

  it('keeps unchanged lines between scattered edits', () => {
    const a = L('1\n2\n3\n4\n5\n6\n7\n8')
    const b = L('1\n2x\n3\n4\n5\n6\n7x\n8\n9')
    expect(diffLines(a, b)).toEqual([
      { oldStart: 1, oldCount: 1, newStart: 1, newCount: 1 },
      { oldStart: 6, oldCount: 1, newStart: 6, newCount: 1 },
      { oldStart: 8, oldCount: 0, newStart: 8, newCount: 1 }
    ])
  })
})

describe('markersFor / changeMarkers', () => {
  it('maps hunks to VS Code-style gutter markers (1-based lines)', () => {
    expect(changeMarkers('a\nb\nc\nd', 'a\nX\nY\nc\nd\ne')).toEqual([
      { kind: 'modified', start: 2, end: 3 },
      { kind: 'added', start: 6, end: 6 }
    ])
  })

  it('puts a deleted marker on the line above the gap, or the first line', () => {
    expect(changeMarkers('a\nb\nc', 'a\nc')).toEqual([{ kind: 'deleted', start: 1, end: 1 }])
    expect(changeMarkers('a\nb\nc', 'b\nc')).toEqual([{ kind: 'deleted', start: 1, end: 1 }])
    expect(markersFor([{ oldStart: 3, oldCount: 2, newStart: 3, newCount: 0 }], 3)).toEqual([
      { kind: 'deleted', start: 3, end: 3 }
    ])
  })

  it('marks a new file as all added, and an unchanged one as nothing', () => {
    expect(changeMarkers(null, 'a\nb')).toEqual([{ kind: 'added', start: 1, end: 2 }])
    expect(changeMarkers('a\nb', 'a\nb')).toEqual([])
  })
})
