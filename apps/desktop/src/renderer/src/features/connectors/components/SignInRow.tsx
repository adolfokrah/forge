import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { COMPUTER } from '@renderer/lib/osWords'
import type { useConnectorSetup } from '../hooks/useConnectorSetup'

/** "Connect with <service>" in the browser, or who is connected with a way to sign out. */
export function SignInRow({
  c,
  setup
}: {
  c: ConnectorInfo
  setup: ReturnType<typeof useConnectorSetup>
}): React.JSX.Element {
  const { busy, signIn, pasteInstead, setPasteInstead } = setup
  return (
    <>
      {c.oauth && c.accountConnected && (
        <div className="cx-setup-row done">
          <Icon name="pass-filled" className="ok" />
          <span>
            {c.oauthAccount ? `Connected as ${c.oauthAccount}` : `${c.name} connected`}
            <span className="muted"> · shared by all your projects</span>
          </span>
          <a
            className="link"
            title={`Signs out of ${c.name} on this ${COMPUTER}`}
            onClick={() => void signIn(false)}
          >
            Disconnect
          </a>
        </div>
      )}
      {c.oauth && !c.accountConnected && (
        <div className="cx-setup-row">
          <Button onClick={() => void signIn(true)} disabled={busy}>
            {busy ? (
              <Icon name="loading" spin size={14} />
            ) : (
              <Icon name="link-external" size={14} />
            )}
            {busy ? 'Waiting for your browser…' : `Connect with ${c.name}`}
          </Button>
          <small className="muted">
            Opens {c.name} in your browser. Approve Forge there and come back; Forge keeps the
            sign-in in your {COMPUTER === 'Mac' ? 'Keychain' : 'secure storage'}.
            {c.siteKeySecret
              ? ' Forge also makes your site its own key that can only send emails.'
              : c.account
                ? ' Or paste a key below.'
                : ''}
            {c.siteKeySecret && c.account && !pasteInstead && (
              <>
                {' '}
                <a className="link" onClick={() => setPasteInstead(true)}>
                  Paste an API key instead
                </a>
              </>
            )}
          </small>
        </div>
      )}
    </>
  )
}
