import { useCallback, useEffect, useState } from 'react'
import type { SiteDomain, SiteDomains } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { Popover } from '@renderer/components/ui/Popover'
import { useUi } from '@renderer/stores/ui'
import { cn } from '@renderer/lib/cn'

const STATE: Record<SiteDomain['state'], { label: string; icon: string }> = {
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

/** The DNS record to add at the domain provider, ready to copy. */
function Record({ d }: { d: SiteDomain }): React.JSX.Element {
  const sub = d.apex ? '@' : d.hostname.split('.')[0]
  return (
    <div className="dns-record">
      <div>
        <span className="muted">Type</span>
        <code>{d.record.type}</code>
      </div>
      <div>
        <span className="muted">Name</span>
        <code title={`Some providers want the full name: ${d.record.name}`}>{sub}</code>
        <Copy text={sub} />
      </div>
      <div>
        <span className="muted">Value / Points to</span>
        <code>{d.record.value}</code>
        <Copy text={d.record.value} />
      </div>
    </div>
  )
}

/** Connect your own domain (Pro): type it, add one DNS record, Forge does the rest. */
export function DomainsDialog({
  projectId,
  anchor,
  onClose
}: {
  projectId: string
  anchor: HTMLElement | null
  onClose: () => void
}): React.JSX.Element | null {
  const [info, setInfo] = useState<SiteDomains | null>(null)
  const [host, setHost] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [needsPro, setNeedsPro] = useState(false)
  const [removing, setRemoving] = useState<string | null>(null)

  const load = useCallback((): void => {
    void window.forge.hosting.domains(projectId).then((r) => {
      if (r.success) setInfo(r.data)
      else setError(r.error.message)
    })
  }, [projectId])

  useEffect(() => load(), [load])
  // Until every domain is live, check again every 30 seconds.
  useEffect(() => {
    if (!info?.domains.some((d) => d.state !== 'live')) return
    const t = setInterval(load, 30_000)
    return () => clearInterval(t)
  }, [info, load])

  const add = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    setNeedsPro(false)
    const r = await window.forge.hosting.addDomain(projectId, host)
    setBusy(false)
    if (!r.success) {
      setNeedsPro(r.error.code === 'upgrade')
      return setError(r.error.message)
    }
    setHost('')
    load()
  }

  const remove = async (hostname: string): Promise<void> => {
    if (removing !== hostname) return setRemoving(hostname)
    setBusy(true)
    const r = await window.forge.hosting.removeDomain(projectId, hostname)
    setBusy(false)
    setRemoving(null)
    if (!r.success) setError(r.error.message)
    load()
  }

  const upgrade = (): void => {
    onClose()
    useUi.getState().openBilling('plan', 'Your own domain is part of Forge Pro.')
  }

  const isPro = info?.plan === 'pro'
  const canAdd = !!info && info.ready && isPro && info.domains.length < info.max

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
                      At the company you bought the domain from (its DNS settings), add this record:
                    </p>
                    <Record d={d} />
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
