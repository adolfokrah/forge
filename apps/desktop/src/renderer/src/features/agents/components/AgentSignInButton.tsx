import type { AgentId } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { useHarnessInfo } from '@renderer/hooks/useHarnessInfo'

// Forge's button names, on shadcn's: the filled one, the bordered one, the quiet one.
const VARIANT = { primary: 'default', secondary: 'outline', ghost: 'ghost' } as const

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
  const info = useHarnessInfo(agent)
  return (
    <Button
      variant={VARIANT[variant]}
      size="sm"
      disabled={disabled || waiting}
      onClick={onSignIn}
      title={waiting ? 'Finish signing in in your browser.' : undefined}
    >
      {waiting ? 'Signing in…' : (info?.meta.signInLabel ?? 'Sign in')}
    </Button>
  )
}
