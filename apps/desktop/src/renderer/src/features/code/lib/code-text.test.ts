import { describe, expect, it } from 'vitest'
import { changeHint, languageLabel, markerDecoration } from './code-text'

describe('languageLabel', () => {
  it('names the language', () => {
    expect(languageLabel('src/routes/about.tsx')).toBe('TypeScript · React')
    expect(languageLabel('styles.css')).toBe('CSS')
    expect(languageLabel('README')).toBe('Plain text')
  })
})

describe('changeHint', () => {
  it('is null without changes', () => {
    expect(changeHint([], 'reply')).toBeNull()
  })
  it('says who changed which lines', () => {
    expect(changeHint([{ kind: 'modified', start: 20, end: 21 }], 'reply')).toBe(
      'Changed by the AI · lines 20–21'
    )
    expect(changeHint([{ kind: 'added', start: 3, end: 3 }], 'saved')).toBe(
      'Changed since the last saved version · line 3'
    )
    expect(
      changeHint(
        [
          { kind: 'added', start: 1, end: 2 },
          { kind: 'deleted', start: 5, end: 5 },
          { kind: 'modified', start: 9, end: 9 },
          { kind: 'added', start: 30, end: 31 }
        ],
        'reply'
      )
    ).toBe('Changed by the AI · lines 1–2, 9…')
    expect(changeHint([{ kind: 'deleted', start: 4, end: 4 }], 'reply')).toBe(
      'Changed by the AI · lines removed'
    )
  })
})

describe('markerDecoration', () => {
  it('uses git colours: green added, blue modified, a red mark for removed', () => {
    const added = markerDecoration({ kind: 'added', start: 1, end: 1 })
    expect(added).toEqual({
      className: 'git-line-added',
      linesDecorationsClassName: 'git-gutter-added'
    })
    expect(markerDecoration({ kind: 'modified', start: 1, end: 1 }).linesDecorationsClassName).toBe(
      'git-gutter-modified'
    )
    const deleted = markerDecoration({ kind: 'deleted', start: 1, end: 1 })
    expect(deleted.className).toBeUndefined()
    expect(deleted.linesDecorationsClassName).toBe('git-gutter-deleted')
  })
  it('uses only class names Monaco keeps (letters, digits, - and _)', () => {
    for (const kind of ['added', 'modified', 'deleted'] as const)
      expect(markerDecoration({ kind, start: 1, end: 1 }).linesDecorationsClassName).toMatch(
        /^[\w\- ]+$/
      )
  })
})
