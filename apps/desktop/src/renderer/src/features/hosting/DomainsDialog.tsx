import { useState } from 'react'
import {
  useDomainChange,
  useDomainCheck,
  useDomainsInfo,
  useHostingPlan,
  type HostingError
} from '@renderer/queries/hosting'
import type { DnsRecord, SiteDomain, SiteDomains } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { Popover } from '@renderer/components/ui/Popover'
import { useUi } from '@renderer/stores/ui'
import { cn } from '@renderer/lib/cn'
import { providerName, recordsOf } from './dns-names'

const STATE: Record<SiteDomain['state'], { label: string; icon: string }> = {
  verify: { label: 'Waiting for your records', icon: 'watch' },
  dns: { label: 'Waiting for DNS', icon: 'watch' },
  certificate: { label: 'Getting https', icon: 'loading' },
  live: { label: 'Live', icon: 'pass-filled' },
  failed: { label: 'Needs attention', icon: 'error' }
}

function Copy({ text }: { text: string }): React.JSX.Element {
  const [done, setDone] = useState(false)
  return (
    <IconButton
      title={done ? 'Copied' : 'Copy'}
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => {
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        })
      }}
    >
      <Icon name={done ? 'check' : 'copy'} size={14} />
    </IconButton>
  )
}

/** One DNS record to add at the domain provider, ready to copy. */
function Record({ d, r }: { d: SiteDomain; r: DnsRecord }): React.JSX.Element {
  const name = providerName(r.name, d)
  return (
    <div className="dns-record">
      <div>
        <span className="muted">Type</span>
        <code>{r.type}</code>
      </div>
      <div>
        <span className="muted">Name</span>
        <code title={`Some providers want the full name: ${r.name}`}>{name}</code>
        <Copy text={name} />
      </div>
      <div>
        <span className="muted">{r.type === 'TXT' ? 'Value' : 'Value / Points to'}</span>
        <code>{r.value}</code>
        <Copy text={r.value} />
      </div>
    </div>
  )
}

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
  // Until every domain is live, it checks again every 30 seconds (queries/hosting.ts).
  const infoQ = useDomainsInfo(projectId)
  const info: SiteDomains | null = infoQ.data ?? null
  const [host, setHost] = useState('')
  const [busy, setBusy] = useState(false)
  const [actionError, setError] = useState<string | null>(null)
  const error = actionError ?? infoQ.error?.message ?? null
  const [needsPro, setNeedsPro] = useState(false)
  const [removing, setRemoving] = useState<string | null>(null)

  const change = useDomainChange(projectId)
  const check = useDomainCheck(projectId)

  const checkNow = (hostname: string): void => {
    setError(null)
    check.mutate(hostname, { onError: (e) => setError(e.message) })
  }

  const add = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    setNeedsPro(false)
    try {
      await change.mutateAsync({ hostname: host, add: true })
      setHost('')
    } catch (e) {
      setNeedsPro((e as HostingError).code === 'upgrade')
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const remove = async (hostname: string): Promise<void> => {
    if (removing !== hostname) return setRemoving(hostname)
    setBusy(true)
    await change.mutateAsync({ hostname, add: false }).catch((e: Error) => setError(e.message))
    setBusy(false)
    setRemoving(null)
  }

  const upgrade = (): void => {
    onClose()
    useUi.getState().openBilling('plan', 'Your own domain is part of Forge Pro.')
  }

  const isPro = info?.plan === 'pro'
  // Pro's custom domains are counted across all of the account's sites.
  const account = useHostingPlan(isPro)?.domains
  const accountFull = !!account && account.used >= account.included
  const canAdd = !!info && info.ready && isPro && info.domains.length < info.max && !accountFull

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
              Put this site on your own domain, like <b>www.bakery.com</b>. It&apos;s part of Forge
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
              <section key={d.hostname} className="domain-row">
                <header>
                  <a
                    className="link"
                    onClick={() => d.state === 'live' && window.open(`https://${d.hostname}`)}
                  >
                    {d.hostname}
                  </a>
                  <span className={cn('domain-state', d.state)}>
                    <Icon name={STATE[d.state].icon} size={12} spin={d.state === 'certificate'} />
                    {STATE[d.state].label}
                  </span>
                  <Button
                    variant="secondary"
                    disabled={busy}
                    onClick={() => void remove(d.hostname)}
                  >
                    {removing === d.hostname ? 'Click again to remove' : 'Remove'}
                  </Button>
                </header>
                <p className="muted">{d.message}</p>
                {d.state !== 'live' && (
                  <>
                    <p className="muted">
                      {recordsOf(d).length > 1
                        ? 'Add these two records where you bought the domain (its DNS settings). Forge checks them for you.'
                        : 'At the company you bought the domain from (its DNS settings), add this record:'}
                    </p>
                    {recordsOf(d).map((r) => (
                      <Record key={`${r.type}:${r.name}`} d={d} r={r} />
                    ))}
                    {(d.state === 'verify' || d.state === 'dns') && (
                      <Button
                        variant="secondary"
                        disabled={busy || check.isPending}
                        onClick={() => checkNow(d.hostname)}
                      >
                        <Icon
                          name={
                            check.isPending && check.variables === d.hostname
                              ? 'loading'
                              : 'refresh'
                          }
                          spin={check.isPending && check.variables === d.hostname}
                          size={14}
                        />{' '}
                        Check now
                      </Button>
                    )}
                    {d.apex && (
                      <div className="callout">
                        <Icon name="warning" />
                        <div>
                          {d.hostname} has no &quot;www&quot;. Many providers don&apos;t allow this
                          kind of record there; if yours doesn&apos;t, connect www.{d.hostname}{' '}
                          instead and set {d.hostname} to forward to it.
                        </div>
                      </div>
                    )}
                  </>
                )}
              </section>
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
                    placeholder="www.bakery.com"
                    autoFocus
                    disabled={busy}
                    onChange={(e) => setHost(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && host.trim() && void add()}
                  />
                  <Button disabled={busy || !host.trim()} onClick={() => void add()}>
                    <Icon name={busy ? 'loading' : 'plus'} spin={busy} size={14} /> Connect
                  </Button>
                </div>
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
