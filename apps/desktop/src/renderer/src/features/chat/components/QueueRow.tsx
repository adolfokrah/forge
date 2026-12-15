import { ArrowRight, Paperclip, PencilSimple as Pencil, X } from '@phosphor-icons/react'
import type { Queued } from '@renderer/stores/queue'
import { Button } from '@renderer/components/ui/button'
import { chipLabel } from '../lib/sent'

const ACTION =
  'size-[22px] rounded-[6px] text-text-faint opacity-0 group-hover/q:opacity-100 focus-visible:opacity-100 hover:bg-ink-3 hover:text-paper'

/** One waiting message (.qi): its number, words, what's attached, then Send now, Edit and Remove. */
export function QueueRow({
  q,
  n,
  canSend,
  onSend,
  onEdit,
  onRemove
}: {
  q: Queued
  n: number
  /** The queue is paused (no reply running), so a message can go now. */
  canSend: boolean
  onSend: () => void
  onEdit: () => void
  onRemove: () => void
}): React.JSX.Element {
  const shown = q.attachments.shown
  return (
    <div className="group/q flex items-center gap-[8px] rounded-[8px] p-[6px] text-[13.5px] text-text-muted hover:bg-ink-2">
      <span className="grid size-[18px] flex-none place-items-center rounded-full border border-line bg-ink-3 text-[11px] text-paper">
        {n}
      </span>
      <span className="min-w-0 flex-1 truncate text-paper" title={q.text}>
        {q.text}
      </span>
      {shown.length > 0 && (
        <span className="inline-flex max-w-[120px] flex-none items-center gap-[5px] rounded-full border border-line bg-ink-3 px-[7px] py-[2px] text-[12px] whitespace-nowrap">
          <Paperclip className="size-[11px] flex-none" />
          <span className="truncate">
            {chipLabel(shown[0])}
            {shown.length > 1 ? ` +${shown.length - 1}` : ''}
          </span>
        </span>
      )}
      {canSend && (
        <Button variant="ghost" size="icon-xs" className={ACTION} title="Send now" onClick={onSend}>
          <ArrowRight className="size-[13px]" />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon-xs"
        className={ACTION}
        title="Edit: put it back in the chat box"
        onClick={onEdit}
      >
        <Pencil className="size-[13px]" />
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        className={ACTION}
        title="Remove from the queue"
        onClick={onRemove}
      >
        <X className="size-[13px]" />
      </Button>
    </div>
  )
}
