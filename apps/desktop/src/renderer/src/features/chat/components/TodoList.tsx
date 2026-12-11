import type { TodoItem } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'

/** The AI's own to-do list, updated live. */
export function TodoList({ items }: { items: TodoItem[] }): React.JSX.Element {
  const doneCount = items.filter((t) => t.status === 'completed').length
  return (
    <div className="todo-list">
      <div className="todo-head">
        <Icon name="checklist" size={14} />
        Plan · {doneCount} of {items.length} done
      </div>
      {items.map((t, i) => (
        <div key={i} className={cn('todo', t.status)}>
          <Icon
            name={
              t.status === 'completed'
                ? 'pass-filled'
                : t.status === 'in_progress'
                  ? 'loading'
                  : 'circle-large-outline'
            }
            spin={t.status === 'in_progress'}
            size={14}
            className={t.status === 'completed' ? 'ok' : 'muted'}
          />
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  )
}
