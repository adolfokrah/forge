import { describe, expect, it } from 'vitest'
import type { TerminalSession } from '@shared/models'
import { neighbourOf, shownTerminal } from './sessions'

const s = (id: string): TerminalSession => ({ id, projectId: 'p', name: id, exited: false })

describe('shownTerminal', () => {
  it('shows the picked terminal while it is open, else the newest', () => {
    expect(shownTerminal([s('a'), s('b')], 'a')).toBe('a')
    expect(shownTerminal([s('a'), s('b')], 'gone')).toBe('b')
    expect(shownTerminal([s('a'), s('b')], undefined)).toBe('b')
    expect(shownTerminal([], 'a')).toBeNull()
  })
})

describe('neighbourOf', () => {
  it('moves to the left neighbour, or the right one for the first', () => {
    expect(neighbourOf([s('a'), s('b'), s('c')], 'b')).toBe('a')
    expect(neighbourOf([s('a'), s('b')], 'a')).toBe('b')
    expect(neighbourOf([s('a')], 'a')).toBeNull()
    expect(neighbourOf([s('a')], 'x')).toBeNull()
  })
})
