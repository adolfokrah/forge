import { describe, expect, it } from 'vitest'
import { gitDotClass, gitLetter, gitTextClass } from './git-status'

describe('git status colours', () => {
  it('reads both vocabularies the same way', () => {
    expect(gitLetter('changed')).toBe('M')
    expect(gitLetter('modified')).toBe('M')
    expect(gitLetter('removed')).toBe('D')
    expect(gitLetter('added')).toBe('A')
  })

  it('colours added green, modified amber, deleted red', () => {
    expect(gitDotClass('added')).toBe('bg-git-added-fg')
    expect(gitTextClass('modified')).toBe('text-git-modified-fg')
    expect(gitTextClass('removed')).toBe('text-git-deleted-fg')
  })
})
