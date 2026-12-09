import { describe, expect, it } from 'vitest'
import { parseChanges, pickBase } from './changes'

describe('change markers base', () => {
  const repo = { head: 'h'.repeat(40), parent: 'p'.repeat(40) }

  it('compares with the version before the latest reply when nothing changed since', () => {
    expect(pickBase('reply', { ...repo, clean: true })).toBe(repo.parent)
  })
  it('compares with the latest version once there are unsaved edits', () => {
    expect(pickBase('reply', { ...repo, clean: false })).toBe(repo.head)
  })
  it('"last saved version" is always the latest version', () => {
    expect(pickBase('saved', { ...repo, clean: true })).toBe(repo.head)
    expect(pickBase('saved', { ...repo, clean: false })).toBe(repo.head)
  })
  it('has nothing to compare without versions, or with only one and no edits', () => {
    expect(pickBase('reply', { head: null, parent: null, clean: true })).toBeNull()
    expect(pickBase('saved', { head: null, parent: null, clean: false })).toBeNull()
    expect(pickBase('reply', { head: repo.head, parent: null, clean: true })).toBeNull()
  })
})

describe('parseChanges', () => {
  it('reads name-status lines and adds untracked files as added', () => {
    expect(
      parseChanges('M\tsrc/App.tsx\nA\tsrc/new.ts\nD\told.css\n', 'notes.md\nsrc/new.ts\n')
    ).toEqual([
      { path: 'src/App.tsx', status: 'modified' },
      { path: 'src/new.ts', status: 'added' },
      { path: 'old.css', status: 'deleted' },
      { path: 'notes.md', status: 'added' }
    ])
    expect(parseChanges('', '')).toEqual([])
  })
})
