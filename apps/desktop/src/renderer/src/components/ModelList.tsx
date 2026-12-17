import type { Effort, ModelOption } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { Input } from '@renderer/components/ui/input'
import { Progress } from '@renderer/components/ui/progress'
import { SEARCH_FROM, type PlanRow } from '@renderer/lib/model-picker'
import { ModelRow } from './ModelRow'
import { ThinkingLevel } from './ThinkingLevel'

/** The model picker's right pane (.mp-r): the plan's models, its use this week, and Thinking. */
export function ModelList({
  plan,
  models,
  total,
  query,
  onQuery,
  currentId,
  usage,
  effort,
  onPick,
  onEffort,
  onSetUp
}: {
  plan: PlanRow | null
  /** The models to show (already searched). */
  models: ModelOption[]
  /** How many usable models the plan has before searching (a long list gets a search box). */
  total: number
  query: string
  onQuery: (query: string) => void
  currentId: string | null
  usage: { percent: number; text: string } | null
  effort: Effort
  onPick: (id: string) => void
  onEffort: (effort: string) => void
  onSetUp: () => void
}): React.JSX.Element {
  const usable = models.filter((m) => m.available)
  return (
    <div className="flex min-h-0 min-w-0 flex-col gap-[2px] p-[10px]">
      <div className="flex items-center gap-[8px] px-[8px] pt-[4px] pb-[8px] text-[13px] font-medium text-text-muted">
        <span>{plan?.name ?? 'AI'} models</span>
        {usage && (
          <>
            <Progress value={usage.percent} className="ml-auto h-1 w-14 rounded-[2px] bg-ink-3" />
            <span className="text-[12.5px] font-normal text-text-faint">{usage.text}</span>
          </>
        )}
      </div>
      {total >= SEARCH_FROM && (
        <label className="relative mx-[4px] mb-[6px] block">
          <MagnifyingGlass className="pointer-events-none absolute top-1/2 left-[9px] size-[14px] -translate-y-1/2 text-text-faint" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={`Search ${total} models`}
            aria-label="Search models"
            className="h-8 border-line bg-ink pl-[30px] text-[13.5px]"
          />
        </label>
      )}
      {query && !usable.length ? (
        <p className="px-[8px] py-[10px] text-[13.5px] text-text-muted">
          No models match “{query}”.
        </p>
      ) : usable.length ? (
        <div className="-mx-[4px] flex min-h-0 flex-1 flex-col gap-[2px] overflow-y-auto px-[4px]">
          {usable.map((m) => (
            <ModelRow
              key={m.id}
              model={m}
              selected={m.id === currentId}
              onPick={() => onPick(m.id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-start gap-[10px] px-[8px] py-[10px] text-[13.5px] leading-[1.45] text-text-muted">
          {models[0]?.note ?? `Set up ${plan?.name ?? 'this AI'} in Settings to use its models.`}
          <Button variant="outline" size="sm" onClick={onSetUp}>
            Open AI settings
          </Button>
        </div>
      )}
      <ThinkingLevel effort={effort} onChange={onEffort} />
    </div>
  )
}
