import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { COMPUTER } from '@renderer/lib/osWords'
import type { useConnectorSetup } from '../hooks/useConnectorSetup'

/** The connector's account key: connected (with Disconnect), or the field to paste it. */
export function AccountRow({
  c,
  setup
}: {
  c: ConnectorInfo
  setup: ReturnType<typeof useConnectorSetup>
}): React.JSX.Element | null {
  const { token, setToken, busy, pasteInstead, saveAccount, openLink } = setup
  return (
    <>
      {c.account &&
        !(c.oauth && c.accountConnected) &&
        !(c.siteKeySecret && !c.accountConnected && !pasteInstead) &&
        (c.accountConnected ? (
          <div className="cx-setup-row done">
            <Icon name="pass-filled" className="ok" />
            <span>
              {c.name} account connected
              <span className="muted"> · shared by all your projects</span>
            </span>
            <a
              className="link"
              title={`Disconnects ${c.name} from every project on this ${COMPUTER}`}
              onClick={() => void saveAccount(null)}
            >
              Disconnect
            </a>
          </div>
        ) : (
          <form
            className="cx-setup-row"
            onSubmit={(e) => {
              e.preventDefault()
              void saveAccount(token)
            }}
          >
            <label htmlFor={`acc-${c.id}`}>{c.account.label}</label>
            <div className="cx-setup-input">
              <input
                id={`acc-${c.id}`}
                className="input"
                type="password"
                autoComplete="off"
                placeholder={c.account.placeholder}
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
              <Button type="submit" disabled={busy || token.trim().length < 8}>
                Connect
              </Button>
            </div>
            <small className="muted">
              {c.account.help}{' '}
              <a className="link" onClick={() => void openLink(c.id, c.account!.url)}>
                Get a key
              </a>
            </small>
          </form>
        ))}
    </>
  )
}
