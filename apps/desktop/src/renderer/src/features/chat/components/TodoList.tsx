import type { TodoItem } from '@shared/models'
import { TodoRow } from './TodoRow'

/** The AI's own to-do list, updated live (.todo): "To-do", "x of y", a circle per item. */
export function TodoList({ items }: { items: TodoItem[] }): React.JSX.Element {
  const doneCount = items.filter((t) => t.status === 'completed').length
  return (
    <div className="flex-none rounded-[10px] border border-line bg-ink-2 px-[10px] py-[8px] text-[12px]">
      <div className="mb-[4px] flex justify-between text-[11px] text-text-faint">
        <span>To-do</span>
        <span>
          {doneCount} of {items.length}
        </span>
      </div>
      {items.map((t, i) => (
        <TodoRow
          key={i}
          text={t.text}
          state={t.status === 'completed' ? 'done' : t.status === 'in_progress' ? 'now' : 'pending'}
        />
      ))}
    </div>
  )
}
