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

/** One action as a faint line with an icon for its kind (.step). A command opens to what it printed. */
export function StepRow({ step }: { step: AgentStep }): React.JSX.Element {
  const icon =
    step.state === 'running' ? (
      <Spinner className="size-[15px] flex-none" />
    ) : (
      <Icon
        name={step.state === 'failed' ? 'error' : stepIcon(step.label)}
        size={15}
        className={cn('size-[15px] flex-none', step.state === 'failed' && 'text-destructive')}
      />
    )
  const label = <span className="min-w-0 truncate">{step.label}</span>
  if (!step.output) {
    return (
      <div className={LOG_LINE} title={step.detail ?? undefined}>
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
          title={step.detail ?? undefined}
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
