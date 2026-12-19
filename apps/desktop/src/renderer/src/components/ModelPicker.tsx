import { CaretDown as ChevronDown } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@renderer/components/ui/popover'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { AgentTile } from '@renderer/components/AgentTile'
import { SELECT } from '@renderer/features/chat/lib/classes'
import { LEVELS } from '@renderer/features/chat/lib/constants'
import { useModelPicker } from '@renderer/hooks/useModelPicker'
import { shortModelLabel } from '@renderer/lib/model-picker'
import { ModelPlans } from './ModelPlans'
import { ModelList } from './ModelList'
import type { ChatPrefsState } from '@renderer/features/chat/hooks/useChatPrefs'

/** The composer's model button, "Opus 5.5 · High", and its two-pane picker. Users pick a model, never a tool. */
export function ModelPicker({ chat }: { chat?: ChatPrefsState } = {}): React.JSX.Element {
  const p = useModelPicker(chat)
  const level = LEVELS.find((l) => l.id === p.effort) ?? LEVELS[1]
  return (
    <Popover open={p.open} onOpenChange={p.setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className={cn(SELECT, 'min-w-0 shrink')}
          aria-label="Choose a model"
          title="Model"
        >
          {p.current ? (
            <>
              <AgentTile
                id={p.current.agent}
                alt=""
                className="size-[15px] shrink-0 rounded-[4px]"
              />
              <span className="truncate">
                {shortModelLabel(p.current.label)}
                <span className="text-text-faint"> · {level.label}</span>
              </span>
            </>
          ) : p.options ? (
            'Choose a model'
          ) : (
            <>
              <Spinner className="size-3" /> Loading models…
            </>
          )}
          <ChevronDown className="size-[10px] text-text-faint" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        alignOffset={-40}
        sideOffset={8}
        className="grid h-[420px] w-[560px] grid-cols-[210px_1fr] overflow-hidden rounded-[14px] p-0 shadow-[0_30px_80px_-20px_var(--shade)]"
      >
        <ModelPlans plans={p.plans} shown={p.shownAgent} onShow={p.showAgent} onSetUp={p.setUp} />
        <ModelList
          plan={p.plans.find((r) => r.agent === p.shownAgent) ?? null}
          models={p.models}
          total={p.total}
          query={p.query}
          onQuery={p.setQuery}
          currentId={p.current?.id ?? null}
          usage={p.usage}
          effort={p.effort}
          onPick={p.pick}
          onEffort={p.setEffort}
          onSetUp={p.setUp}
        />
      </PopoverContent>
    </Popover>
  )
}
