import { HourglassMedium } from '@phosphor-icons/react'
import type { BackgroundTask } from '@shared/models'
import { Button } from '@renderer/components/ui/button'

/** Work the AI left running, docked on top of the chat box like the queue. */
export function BackgroundPanel({
  tasks,
  stop
}: {
  tasks: BackgroundTask[]
  stop: () => void
}): React.JSX.Element {
  return (
    <div
      aria-label="Running in the background"
      className="mx-[6px] -mb-px rounded-t-[12px] border border-b-0 border-line bg-ink p-[6px]"
    >
      <div className="flex items-center gap-[8px] px-[6px] pt-[2px] pb-[6px] text-[12.5px]">
        <span className="font-medium text-paper">Running in the background · {tasks.length}</span>
        <span className="text-text-faint">The AI carries on when it ends</span>
        <Button
          variant="ghost"
          size="xs"
          className="ml-auto h-auto px-0 py-0 text-[12.5px] font-normal text-text-faint hover:bg-transparent hover:text-paper"
          onClick={stop}
        >
          Stop
        </Button>
      </div>
      <ul className="flex flex-col">
        {tasks.map((t) => (
          <li
            key={t.id}
            className="flex items-center gap-[8px] rounded-[8px] px-[6px] py-[5px] text-[13px] text-text-muted"
          >
            <HourglassMedium className="size-[13px] flex-none text-text-faint" />
            <span className="min-w-0 truncate">{t.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
