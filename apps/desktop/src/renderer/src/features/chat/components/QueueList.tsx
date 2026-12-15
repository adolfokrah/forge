import type { Queued } from '@renderer/stores/queue'
import { Button } from '@renderer/components/ui/button'
import { QueueRow } from './QueueRow'

/** Messages waiting their turn, docked on top of the chat box (.queue). */
export function QueueList({
  queued,
  working,
  sendNow,
  clear,
  onEdit,
  onRemove
}: {
  queued: Queued[]
  working: boolean
  sendNow: (id: string) => void
  clear: () => void
  onEdit: (q: Queued) => void
  onRemove: (q: Queued) => void
}): React.JSX.Element {
  return (
    <div
      aria-label="Queued messages"
      className="mx-[6px] -mb-px rounded-t-[12px] border border-b-0 border-line bg-ink p-[6px]"
    >
      <div className="flex items-center gap-[8px] px-[6px] pt-[2px] pb-[6px] text-[11.5px]">
        <span className="font-medium text-paper">Queued · {queued.length}</span>
        <span className="text-text-faint">
          {working ? 'Sends when the AI finishes' : 'Paused: send one now, or edit it'}
        </span>
        <Button
          variant="ghost"
          size="xs"
          className="ml-auto h-auto px-0 py-0 text-[11.5px] font-normal text-text-faint hover:bg-transparent hover:text-paper"
          onClick={clear}
        >
          Clear
        </Button>
      </div>
      {queued.map((q, i) => (
        <QueueRow
          key={q.id}
          q={q}
          n={i + 1}
          canSend={!working}
          onSend={() => sendNow(q.id)}
          onEdit={() => onEdit(q)}
          onRemove={() => onRemove(q)}
        />
      ))}
    </div>
  )
}
