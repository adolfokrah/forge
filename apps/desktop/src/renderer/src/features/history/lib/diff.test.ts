import { describe, expect, it } from 'vitest'
import { DIFF_CAP, parseDiff, visibleRows } from './diff'

describe('parseDiff', () => {
  it('numbers old and new lines across a hunk', () => {
    const rows = parseDiff(
      ['diff --git a/x b/x', '--- a/x', '+++ b/x', '@@ -1,2 +1,2 @@', ' keep', '-old', '+new'].join(
        '\n'
      )
    )
    expect(rows).toEqual([
      { kind: 'hunk', text: '@@ -1,2 +1,2 @@' },
      { kind: 'ctx', text: 'keep', oldLine: 1, newLine: 1 },
      { kind: 'del', text: 'old', oldLine: 2, newLine: null },
      { kind: 'add', text: 'new', oldLine: null, newLine: 2 }
    ])
  })
})

describe('visibleRows', () => {
  const rows = parseDiff(['@@ -1,400 +1,400 @@', ...Array(400).fill(' x')].join('\n'))
  it('caps long changes until all are asked for', () => {
    expect(visibleRows(rows, false)).toHaveLength(DIFF_CAP)
    expect(visibleRows(rows, true)).toHaveLength(401)
  })
})
