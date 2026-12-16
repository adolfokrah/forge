import { TodoList } from '@renderer/features/chat/components/TodoList'
import { todosAt, type TimedTodo } from '../../lib/demo-todos'

/** The AI's to-do list at time `t`, shown with the chat's own list. */
export function DemoTodos({
  todos,
  done,
  t
}: {
  todos: readonly TimedTodo[]
  /** When the last item finishes. */
  done: number
  t: number
}): React.JSX.Element | null {
  const items = todosAt(todos, done, t)
  return items.length ? <TodoList items={items} /> : null
}
