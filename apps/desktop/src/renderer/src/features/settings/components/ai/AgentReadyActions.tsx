import type { AgentStatus } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { ItemActions } from '@renderer/components/ui/item'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { QUIET_BUTTON } from '../../lib/classes'
import { RemoveKeyButton } from './RemoveKeyButton'

/**
 * A ready AI: the "Ready" dot, and Sign out (and Remove key, for a key added in Forge),
 * shown on the default AI's card and on the others while the pointer is over them.
 */
export function AgentReadyActions({
  agent,
  isDefault,
  signingOut,
  onSignOut
}: {
  agent: Extract<AgentStatus, { installed: true }>
  isDefault: boolean
  signingOut: boolean
  onSignOut: () => void
}): React.JSX.Element {
  return (
    <ItemActions className="gap-1">
      <span className="mr-1 inline-flex items-center gap-[6px] text-[12.5px] whitespace-nowrap text-text-muted">
        <i aria-hidden className="size-[7px] rounded-full bg-brand" />
        Ready
      </span>
      <span
        className={cn(
          'flex items-center',
          !isDefault && 'hidden group-focus-within/agent:flex group-hover/agent:flex'
        )}
      >
        <RemoveKeyButton agent={agent} className={QUIET_BUTTON} />
        <Button
          variant="ghost"
          size="sm"
          className={QUIET_BUTTON}
          disabled={signingOut}
          onClick={onSignOut}
        >
          {signingOut && <Spinner className="size-3" />}
          Sign out
        </Button>
      </span>
    </ItemActions>
  )
}
