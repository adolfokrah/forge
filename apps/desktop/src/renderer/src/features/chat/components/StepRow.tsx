import type { AgentStep } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { useStepRow } from '../hooks/useStepRow'
import { StateIcon } from './StateIcon'

/** One action. File changes show +/− line counts and open to a short code peek. */
export function StepRow({ step }: { step: AgentStep }): React.JSX.Element {
  const { open, setOpen } = useStepRow()
  const hasCounts = step.added !== undefined
  const head = (
    <>
      <StateIcon state={step.state} />
      <span className="step">{step.label}</span>
      {hasCounts && (
        <span className="stat">
          {step.added ? <span className="add">+{step.added}</span> : null}
          {step.removed ? <span className="del">−{step.removed}</span> : null}
        </span>
      )}
    </>
  )
  const peek = step.preview ?? step.output ?? null
  if (!peek) {
    return (
      <div className="tool-row" title={step.detail ?? undefined}>
        {head}
      </div>
    )
  }
  return (
    <div className="step-peek">
      <button
        type="button"
        className="tool-row"
        title={step.detail ?? undefined}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {head}
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={12} className="muted" />
      </button>
      {open && (
        <pre className="code-peek">
          {step.detail && <div className="code-peek-file">{step.detail}</div>}
          <code>{peek}</code>
        </pre>
      )}
    </div>
  )
}
