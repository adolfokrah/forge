import type { AgentId } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { signInLabel } from '../agent-access-text'

/** The one account sign-in button: same label and waiting state in every surface. */
export function AgentSignInButton({
  agent,
  waiting,
  onSignIn,
  disabled,
  variant = 'secondary'
}: {
  agent: AgentId
  waiting: boolean
  onSignIn: () => void
  disabled?: boolean
  variant?: 'primary' | 'secondary' | 'ghost'
}): React.JSX.Element {
  return (
    <Button
      variant={variant}
      disabled={disabled || waiting}
      onClick={onSignIn}
      title={waiting ? 'Finish signing in in your browser.' : undefined}
    >
      {waiting ? 'Signing in…' : signInLabel(agent)}
    </Button>
  )
}
