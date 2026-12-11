import type { AgentStep, StepState } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'

/** A step's state as a small icon: done, failed, running or waiting. */
export function StateIcon({ state }: { state: StepState | AgentStep['state'] }): React.JSX.Element {
  if (state === 'done') return <Icon name="pass-filled" className="ok" size={14} />
  if (state === 'failed') return <Icon name="error" className="bad" size={14} />
  if (state === 'running') return <Icon name="loading" spin size={14} />
  return <Icon name="circle-large-outline" className="muted" size={14} />
}
