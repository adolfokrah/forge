import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'

/** "Plan first": Forge shows a plan to approve before it changes anything. */
export function PlanFirstToggle({
  planFirst,
  setPlanFirst
}: {
  planFirst: boolean
  setPlanFirst: (on: boolean) => void
}): React.JSX.Element {
  return (
    <button
      type="button"
      className={cn('composer-opt', planFirst && 'on')}
      aria-pressed={planFirst}
      title="Plan first: Forge shows you a plan to approve before changing anything"
      onClick={() => setPlanFirst(!planFirst)}
    >
      <Icon name="checklist" size={14} />
      {planFirst && 'Plan first'}
    </button>
  )
}
