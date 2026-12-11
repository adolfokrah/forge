import type { AgentStep } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { StepRow } from './StepRow'

/** The actions a reply took, folded into one line once a long list is finished. */
export function Steps({ steps, open }: { steps: AgentStep[]; open: boolean }): React.JSX.Element {
  const rows = (
    <div className="tool">
      {steps.map((s) => (
        <StepRow key={s.id} step={s} />
      ))}
    </div>
  )
  // Short lists stay open; long finished lists fold into one line.
  if (open || steps.length <= 3) return rows
  return (
    <details className="steps">
      <summary>
        <Icon name="chevron-right" />
        <span style={{ flex: 'none' }}>{steps.length} steps</span>
      </summary>
      {rows}
    </details>
  )
}
