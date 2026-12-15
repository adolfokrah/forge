import type { Effort, ModelOption } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Progress } from '@renderer/components/ui/progress'
import type { PlanRow } from '@renderer/lib/model-picker'
import { ModelRow } from './ModelRow'
import { ThinkingLevel } from './ThinkingLevel'

/** The model picker's right pane (.mp-r): the plan's models, its use this week, and Thinking. */
export function ModelList({
  plan,
  models,
  currentId,
  usage,
  effort,
  onPick,
  onEffort,
  onSetUp
}: {
  plan: PlanRow | null
  models: ModelOption[]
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
      {usable.length ? (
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
