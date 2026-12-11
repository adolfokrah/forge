import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { COMPUTER } from '@renderer/lib/osWords'

/** "Connect with <service>", then who is connected, as the connector's setup shows it. */
export function CxSignIn({ c, busy }: { c: ConnectorInfo; busy: boolean }): React.JSX.Element {
  return (
    <div className="cx-setup">
      {c.accountConnected ? (
        <div className="cx-setup-row done">
          <Icon name="pass-filled" className="ok" />
          <span>
            Connected as {c.oauthAccount}
            <span className="muted"> · shared by all your projects</span>
          </span>
          <a className="link">Disconnect</a>
        </div>
      ) : (
        <div className="cx-setup-row">
          <span className="btn" data-tour="sign-in">
            <Icon name={busy ? 'loading' : 'link-external'} spin={busy} size={14} />
            {busy ? 'Waiting for your browser…' : `Connect with ${c.name}`}
          </span>
          <small className="muted">
            Opens {c.name} in your browser. Approve Forge there and come back; Forge keeps the
            sign-in in your {COMPUTER === 'Mac' ? 'Keychain' : 'secure storage'}.
          </small>
        </div>
      )}
    </div>
  )
}
