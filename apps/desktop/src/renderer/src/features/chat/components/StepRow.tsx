import type { AgentStep } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@renderer/components/ui/collapsible'
import { Icon } from '@renderer/components/ui/Icon'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { LOG_LINE } from '../lib/classes'
import { stepIcon } from '../lib/steps'
import { CodePeek } from './CodePeek'

/**
 * One action as a faint line with an icon for its kind (.step). A command opens to what it
 * printed. A failed action shows red only when `loud` (it ended the reply); otherwise it's a
 * dead end the AI moved past, shown quietly.
 */
export function StepRow({ step, loud }: { step: AgentStep; loud: boolean }): React.JSX.Element {
  const failed = step.state === 'failed'
  const icon =
    step.state === 'running' ? (
      <Spinner className="size-[15px] flex-none" />
    ) : (
      <Icon
        name={failed && loud ? 'error' : stepIcon(step.label)}
        size={15}
        className={cn(
          'size-[15px] flex-none',
          failed && (loud ? 'text-destructive' : 'opacity-60')
        )}
      />
    )
  const label = (
    <span
      className={cn('min-w-0 truncate', failed && !loud && 'line-through decoration-text-faint')}
    >
      {step.label}
    </span>
  )
  // What a quiet failure was, on hover.
  const title =
    failed && !loud
      ? 'This didn’t work; the AI carried on another way.'
      : (step.detail ?? undefined)
  if (!step.output) {
    return (
      <div className={LOG_LINE} title={title}>
        {icon}
        {label}
      </div>
    )
  }
  return (
    <Collapsible className="flex flex-col gap-[6px]">
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          title={title}
          className={cn(
            LOG_LINE,
            'h-auto w-fit max-w-full justify-start rounded-none p-0 text-[14px] font-normal hover:bg-transparent hover:text-paper'
          )}
        >
          {icon}
          {label}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <CodePeek file={step.detail} code={step.output} />
      </CollapsibleContent>
    </Collapsible>
  )
}
