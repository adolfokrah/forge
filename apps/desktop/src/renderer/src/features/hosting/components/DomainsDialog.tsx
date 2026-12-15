import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { Popover } from '@renderer/components/ui/WorkbenchPopover'
import { useOwnDomains } from '../hooks/useOwnDomains'
import { DomainRow } from './DomainRow'

/**
 * Connect your own domain (Pro): type it, add two DNS records (a TXT record that proves
 * it's yours and a CNAME that points it here), and Forge does the rest.
 */
export function DomainsDialog({
  projectId,
  anchor,
  onClose
}: {
  projectId: string
  anchor: HTMLElement | null
  onClose: () => void
}): React.JSX.Element | null {
  const {
    info,
    host,
    setHost,
    busy,
    error,
    needsPro,
    removing,
    check,
    checkNow,
    add,
    remove,
    upgrade,
    isPro,
    account,
    accountFull,
    canAdd
  } = useOwnDomains(projectId, onClose)

  return (
    <Popover anchor={anchor} onClose={onClose} busy={busy} width={480} label="Your own domain">
      <div className="modal-head">
        <Icon name="globe" size={20} />
        <h2 className="h2">Your own domain</h2>
        <IconButton title="Close" disabled={busy} onClick={onClose}>
          <Icon name="close" />
        </IconButton>
      </div>
      <div className="modal-body">
        {!info && !error && (
          <div className="thinking">
            <Icon name="loading" spin /> Loading…
          </div>
        )}
        {info && !info.ready && (
          <p className="muted" style={{ margin: 0 }}>
            Connecting your own domain is almost ready on Forge hosting. Your site stays on its free
            address until then.
          </p>
        )}
        {info?.ready && !isPro && (
          <>
            <p style={{ margin: 0 }}>
              Put this site on your own domain, like <b>shop.bakery.com</b>. It&apos;s part of Forge
              Pro, with https set up and renewed for you.
            </p>
            <Button className="btn-upgrade" onClick={upgrade}>
              <Icon name="star-full" size={14} /> See plans
            </Button>
          </>
        )}
        {info?.ready && isPro && (
          <>
            {info.domains.map((d) => (
              <DomainRow
                key={d.hostname}
                d={d}
                busy={busy}
                removing={removing}
                check={check}
                checkNow={checkNow}
                remove={remove}
              />
            ))}
            {isPro && account && (
              <small className="muted">
                {account.used} of {account.included} custom domains used
                {accountFull &&
                  `. Forge Pro includes ${account.included} custom domains. Remove one to add another.`}
              </small>
            )}
            {canAdd && (
              <label className="field">
                <span>{info.domains.length ? 'Add another domain' : 'Your domain'}</span>
                <div className="domain-add">
                  <input
                    className="input"
                    value={host}
                    placeholder="bakery.com or shop.bakery.com"
                    autoFocus
                    disabled={busy}
                    onChange={(e) => setHost(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && host.trim() && void add()}
                  />
                  <Button disabled={busy || !host.trim()} onClick={() => void add()}>
                    <Icon name={busy ? 'loading' : 'plus'} spin={busy} size={14} /> Connect
                  </Button>
                </div>
                <small className="muted">
                  Use your main domain (bakery.com) or a subdomain (shop.bakery.com).
                </small>
              </label>
            )}
            {!info.domains.length && (
              <p className="muted" style={{ margin: 0 }}>
                Don&apos;t have one yet? Buy it from any domain company (Namecheap, GoDaddy,
                Cloudflare…), then connect it here. Your free address keeps working too.
              </p>
            )}
          </>
        )}
        {error && <div className="msg-error">{error}</div>}
        {needsPro && (
          <Button className="btn-upgrade" onClick={upgrade}>
            <Icon name="star-full" size={14} /> See plans
          </Button>
        )}
      </div>
    </Popover>
  )
}
