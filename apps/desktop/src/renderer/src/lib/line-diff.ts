// Line diff for the Code tab's change markers (Myers' O(ND) algorithm), and the step from
// a diff to gutter markers the way VS Code draws them: green bars for added lines, blue
// for changed ones, a red triangle where lines were deleted.

/** A run of changed lines: `oldCount` lines at `oldStart` became `newCount` at `newStart` (0-based). */
export interface Hunk {
  oldStart: number
  oldCount: number
  newStart: number
  newCount: number
}

/** A gutter marker on lines `start`..`end` of the current file (1-based, inclusive). */
export interface Marker {
  kind: 'added' | 'modified' | 'deleted'
  start: number
  end: number
}

/** Above this many edits the files are too different to be worth marking line by line. */
const MAX_EDITS = 4000

export const splitLines = (text: string): string[] => (text === '' ? [] : text.split(/\r?\n/))

/** The hunks that turn `a` into `b`, or null when they differ too much to compute cheaply. */
export function diffLines(a: string[], b: string[]): Hunk[] | null {
  // Common start and end never change; diff only the middle.
  let pre = 0
  while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++
  let suf = 0
  while (
    suf < a.length - pre &&
    suf < b.length - pre &&
    a[a.length - 1 - suf] === b[b.length - 1 - suf]
  )
    suf++
  const A = a.slice(pre, a.length - suf)
  const B = b.slice(pre, b.length - suf)
  const n = A.length
  const m = B.length
  if (!n && !m) return []
  if (!n || !m) return [{ oldStart: pre, oldCount: n, newStart: pre, newCount: m }]

  const max = n + m
  const off = max
  const v = new Int32Array(2 * max + 2)
  const trace: Int32Array[] = []
  let found = false
  for (let d = 0; d <= Math.min(max, MAX_EDITS) && !found; d++) {
    trace.push(v.slice())
    for (let k = -d; k <= d; k += 2) {
      let x =
        k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])
          ? v[off + k + 1]
          : v[off + k - 1] + 1
      let y = x - k
      while (x < n && y < m && A[x] === B[y]) {
        x++
        y++
      }
      v[off + k] = x
      if (x >= n && y >= m) {
        found = true
        break
      }
    }
  }
  if (!found) return null

  // Walk back through the saved rows to list which lines were kept.
  const kept: [number, number][] = []
  let x = n
  let y = m
  for (let d = trace.length - 1; d >= 0; d--) {
    const row = trace[d]
    const k = x - y
    const prevK = k === -d || (k !== d && row[off + k - 1] < row[off + k + 1]) ? k + 1 : k - 1
    const prevX = row[off + prevK]
    const prevY = prevX - prevK
    while (x > prevX && y > prevY) {
      x--
      y--
      kept.push([x, y])
    }
    if (d > 0) {
      x = prevX
      y = prevY
    }
  }
  kept.reverse()

  // Gaps between kept lines are the hunks.
  const hunks: Hunk[] = []
  let ai = 0
  let bi = 0
  for (const [ka, kb] of [...kept, [n, m] as [number, number]]) {
    if (ka > ai || kb > bi)
      hunks.push({ oldStart: pre + ai, oldCount: ka - ai, newStart: pre + bi, newCount: kb - bi })
    ai = ka + 1
    bi = kb + 1
  }
  return hunks
}

/** Gutter markers for the current file's lines. */
export function markersFor(hunks: Hunk[], lineCount: number): Marker[] {
  return hunks.map((h) => {
    if (!h.newCount) {
      // Deleted lines sit between two lines; mark the line above (or the first line).
      const line = Math.min(Math.max(1, h.newStart), Math.max(1, lineCount))
      return { kind: 'deleted', start: line, end: line }
    }
    return {
      kind: h.oldCount ? 'modified' : 'added',
      start: h.newStart + 1,
      end: h.newStart + h.newCount
    }
  })
}

/** Markers comparing a file with its base version; null base means the file is new. */
export function changeMarkers(base: string | null, current: string): Marker[] {
  const now = splitLines(current)
  if (base === null) return now.length ? [{ kind: 'added', start: 1, end: now.length }] : []
  const hunks = diffLines(splitLines(base), now)
  if (!hunks) return now.length ? [{ kind: 'modified', start: 1, end: now.length }] : []
  return markersFor(hunks, now.length)
}
