import { Steps } from '@renderer/features/chat/components/Steps'
import { stepsAt, type TimedStep } from '../../lib/demo-steps'

/** The AI's steps at time `t`, shown with the chat's own step rows. */
export function DemoSteps({
  steps,
  done,
  t
}: {
  steps: readonly TimedStep[]
  /** When the last step finishes. */
  done: number
  t: number
}): React.JSX.Element | null {
  const shown = stepsAt(steps, done, t)
  return shown.length ? <Steps steps={shown} open lastPart replyFailed={false} /> : null
}
