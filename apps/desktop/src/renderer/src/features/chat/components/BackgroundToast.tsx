import { Button } from '@renderer/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@renderer/components/ui/popover'
import { Spinner } from '@renderer/components/ui/spinner'
import { useChat } from '@renderer/stores/chat'
import { useBackgroundTasks } from '../hooks/useBackgroundTasks'

/**
 * Work the AI left running, as a small toast pinned to the chat's top right: the first
 * task's name and "+N more". Opening it lists them all, with Stop.
 */
export function BackgroundToast({ projectId }: { projectId: string }): React.JSX.Element | null {
  const tasks = useBackgroundTasks(projectId)
  const cancel = useChat((s) => s.cancel)
  if (!tasks.length) return null
  const [first, ...rest] = tasks
  return (
    <div className="pointer-events-none relative z-20 h-0">
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Running in the background"
            className="pointer-events-auto absolute top-[8px] right-[12px] flex max-w-[calc(100%-24px)] items-center gap-[8px] rounded-full border border-line bg-ink px-[12px] py-[6px] text-[12.5px] text-paper shadow-lg hover:bg-ink-hover"
          >
            <Spinner className="size-[13px] flex-none text-text-faint" />
            <span className="min-w-0 truncate">{first.label}</span>
            {rest.length > 0 && (
              <span className="flex-none text-text-faint">+{rest.length} more</span>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-[280px] p-[6px]">
          <div className="px-[6px] pt-[2px] pb-[6px] text-[12.5px] text-text-faint">
            Running in the background. The AI carries on when it ends.
          </div>
          <ul className="flex flex-col">
            {tasks.map((t) => (
              <li
                key={t.id}
                className="flex items-center gap-[8px] px-[6px] py-[5px] text-[13px] text-text-muted"
              >
                <Spinner className="size-[12px] flex-none text-text-faint" />
                <span className="min-w-0 truncate">{t.label}</span>
              </li>
            ))}
          </ul>
          <Button
            variant="ghost"
            size="xs"
            className="mt-[4px] w-full justify-center text-[12.5px] text-text-muted"
            onClick={() => cancel(projectId)}
          >
            Stop
          </Button>
        </PopoverContent>
      </Popover>
    </div>
  )
}
