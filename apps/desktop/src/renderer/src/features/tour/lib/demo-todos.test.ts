import { describe, expect, it } from 'vitest'
import { todosAt } from './demo-todos'

const TODOS = [
  { at: 1, text: 'Plan the pages' },
  { at: 2, text: 'Home page' },
  { at: 3, text: 'Check it' }
]

describe('todosAt', () => {
  it('is empty before the list is written', () => {
    expect(todosAt(TODOS, 4, 0.5)).toEqual([])
  })
  it('works through the items one at a time', () => {
    expect(todosAt(TODOS, 4, 2.5).map((t) => t.status)).toEqual([
      'completed',
      'in_progress',
      'pending'
    ])
  })
  it('is all done from `done`', () => {
    expect(todosAt(TODOS, 4, 4).every((t) => t.status === 'completed')).toBe(true)
  })
})
