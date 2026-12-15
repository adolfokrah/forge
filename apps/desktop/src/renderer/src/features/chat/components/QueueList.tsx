import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import type { Queued } from '../hooks/useMessageQueue'

/** Messages waiting their turn above the chat box: edit, remove, or send now. */
export function QueueList({
  queued,
  working,
  sendQueued,
  onEdit,
  onRemove
}: {
  queued: Queued[]
  working: boolean
  sendQueued: () => void
  onEdit: (q: Queued) => void
  onRemove: (q: Queued) => void
}): React.JSX.Element {
  return (
    <div className="queue" aria-label="Queued messages">
      <div className="queue-head">
        <Icon name="list-ordered" size={13} />
        <span>
          {queued.length} queued · {working ? 'sends when Forge finishes' : 'paused'}
        </span>
        {!working && (
          <button type="button" className="link" onClick={sendQueued}>
            Send now
          </button>
        )}
      </div>
      {queued.map((q, i) => (
        <div key={q.id} className="queue-row">
          <span className="queue-n">{i + 1}</span>
          <span className="queue-text" title={q.text}>
            {q.text}
            {q.attachments.shown.length > 0 && (
              <span className="muted"> · {q.attachments.shown.length} attached</span>
            )}
          </span>
          <IconButton title="Edit: put it back in the chat box" onClick={() => onEdit(q)}>
            <Icon name="edit" size={13} />
          </IconButton>
          <IconButton title="Remove from the queue" onClick={() => onRemove(q)}>
            <Icon name="close" size={13} />
          </IconButton>
        </div>
      ))}
    </div>
  )
}
