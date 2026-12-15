import type { AgentStep } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { useStepRow } from '../hooks/useStepRow'
import { LOG_LINE } from '../lib/classes'
import { stepIcon } from '../lib/steps'
import { CodePeek } from './CodePeek'

/** One action as a faint line with an icon for its kind (.step). A command opens to what it printed. */
export function StepRow({ step }: { step: AgentStep }): React.JSX.Element {
  const { open, setOpen } = useStepRow()
  const icon =
    step.state === 'running' ? (
      <Spinner className="size-[15px] flex-none" />
    ) : (
      <Icon
        name={step.state === 'failed' ? 'error' : stepIcon(step.label)}
        size={15}
        className={cn('flex-none', step.state === 'failed' && 'text-destructive')}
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
    <div className="flex flex-col gap-[6px]">
      <button
        type="button"
        className={cn(LOG_LINE, 'w-fit max-w-full text-left hover:text-paper')}
        title={step.detail ?? undefined}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {icon}
        {label}
      </button>
      {open && <CodePeek file={step.detail} code={step.output} />}
    </div>
  )
}
