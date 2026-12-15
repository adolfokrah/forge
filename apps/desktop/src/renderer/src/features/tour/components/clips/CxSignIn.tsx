import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { SetupDoneRow } from '@renderer/features/connectors/components/SetupDoneRow'
import { SETUP_ROW } from '@renderer/features/connectors/lib/classes'
import { NOTE } from '@renderer/lib/dialog-classes'
import { COMPUTER } from '@renderer/lib/osWords'

/** "Connect with <service>", then who is connected, as the connector's Settings tab shows it. */
export function CxSignIn({ c, busy }: { c: ConnectorInfo; busy: boolean }): React.JSX.Element {
  return c.accountConnected ? (
    <SetupDoneRow action="Disconnect">
      Connected as {c.oauthAccount}
      <span className="text-text-faint"> · shared by all your projects</span>
    </SetupDoneRow>
  ) : (
    <div className={SETUP_ROW}>
      <Button size="sm" tabIndex={-1} data-tour="sign-in">
        {busy ? (
          <Spinner className="size-3.5" />
        ) : (
          <Icon name="link-external" className="size-3.5" />
        )}
        {busy ? 'Waiting for your browser…' : `Connect with ${c.name}`}
      </Button>
      <small className={NOTE}>
        Opens {c.name} in your browser. Approve Forge there and come back; Forge keeps the sign-in
        in your {COMPUTER === 'Mac' ? 'Keychain' : 'secure storage'}.
      </small>
    </div>
  )
}
