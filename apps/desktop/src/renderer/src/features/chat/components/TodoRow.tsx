import { cn } from '@renderer/lib/cn'

/** One to-do line (.it): a faint struck-through line when done, paper with a ring when current. */
export function TodoRow({
  text,
  state
}: {
  text: React.ReactNode
  state: 'done' | 'now' | 'pending' | 'failed'
}): React.JSX.Element {
  return (
    <div
      className={cn(
        'flex gap-[8px] py-[3px] text-text-muted',
        state === 'done' && 'text-text-faint line-through',
        state === 'now' && 'text-paper',
        state === 'failed' && 'text-destructive'
      )}
    >
      <i
        className={cn(
          'mt-[2px] size-[13px] flex-none rounded-full border border-text-faint',
          state === 'done' && 'bg-text-faint',
          state === 'now' && 'border-2 border-paper',
          state === 'failed' && 'border-destructive'
        )}
      />
      <span className="min-w-0">{text}</span>
    </div>
  )
}
