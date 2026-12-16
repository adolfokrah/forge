// The AI's to-do list in a clip, as the chat shows it at a moment.
import type { TodoItem } from '@shared/models'

/** A to-do that's started at `at` seconds (it's done when the next one starts). */
export interface TimedTodo {
  at: number
  text: string
}

/**
 * The list at `t`: written all at once when the first item starts, then worked through one
 * at a time; every item is done from `done`. Empty before the list is written.
 */
export function todosAt(todos: readonly TimedTodo[], done: number, t: number): TodoItem[] {
  if (!todos.length || t < todos[0].at) return []
  return todos.map((todo, i) => {
    const end = todos[i + 1]?.at ?? done
    const status = t >= end ? 'completed' : t >= todo.at ? 'in_progress' : 'pending'
    return { text: todo.text, status }
  })
}
