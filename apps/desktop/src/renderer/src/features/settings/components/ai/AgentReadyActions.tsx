import type { AgentStatus } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { ItemActions } from '@renderer/components/ui/item'
import { Spinner } from '@renderer/components/ui/spinner'
import { QUIET_BUTTON } from '../../lib/classes'
import { ConnectProviderMenu } from '@renderer/features/agents/components/ConnectProviderMenu'
import { RemoveKeyButton } from './RemoveKeyButton'

/**
 * A ready AI: the "Ready" dot, and Sign out (and Remove key, for a key added in Forge),
 * always shown.
 */
export function AgentReadyActions({
  agent,
  signingOut,
  onSignOut
}: {
  agent: Extract<AgentStatus, { installed: true }>
  signingOut: boolean
  onSignOut: () => void
}): React.JSX.Element {
  return (
    <ItemActions className="gap-1">
      <span className="mr-1 inline-flex items-center gap-[6px] text-[12.5px] whitespace-nowrap text-text-muted">
        <i aria-hidden className="size-[7px] rounded-full bg-brand" />
        Ready
      </span>
      <span className="flex items-center">
        <ConnectProviderMenu agent={agent.id} className={QUIET_BUTTON} />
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
