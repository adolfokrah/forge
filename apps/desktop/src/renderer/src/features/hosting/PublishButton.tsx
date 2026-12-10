import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { HostingStatus, SiteDomain } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { Popover } from '@renderer/components/ui/Popover'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useGitHub } from '@renderer/stores/github'
import { unwrap } from '@renderer/lib/query'
import {
  refreshHosting,
  useHostingPlan,
  useHostingStatus,
  useSiteDomains
} from '@renderer/queries/hosting'
import { useUi } from '@renderer/stores/ui'
import { cn } from '@renderer/lib/cn'
import { dollars, ordinal } from './money'
import { DomainsDialog } from './DomainsDialog'

const SUFFIX = '.forge-live.workers.dev'

type Check = { state: 'idle' | 'checking' } | { state: 'ok' | 'bad'; reason: string | null }

/** The site's own domains (Pro), loaded for a published site. */
const useDomains = useSiteDomains

/** "Live" for a working domain, else where it's up to. */
const domainNote = (d: SiteDomain): string =>
  d.state === 'live' ? 'Live' : d.state === 'failed' ? 'Needs attention' : 'Setting up'

function DomainList({ domains }: { domains: SiteDomain[] }): React.JSX.Element | null {
  if (!domains.length) return null
  return (
    <div className="pub-domains">
      {domains.map((d) => (
        <div key={d.hostname} className="pub-url">
          <Icon
            name={d.state === 'live' ? 'pass-filled' : d.state === 'failed' ? 'error' : 'watch'}
            className={cn(d.state === 'live' && 'ok')}
          />
          <a
            className="link"
            onClick={() => d.state === 'live' && window.open(`https://${d.hostname}`)}
          >
            {d.hostname}
          </a>
          <span className="muted">{domainNote(d)}</span>
        </div>
      ))}
    </div>
  )
}

function PublishDialog({
  projectId,
  status,
  anchor,
  onClose,
  onDone
}: {
  projectId: string
  status: HostingStatus
  anchor: HTMLElement | null
  onClose: () => void
  onDone: () => void
}): React.JSX.Element | null {
  const updating = !!status.site
  const [name, setName] = useState(status.site?.name ?? status.suggested)
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  // The site needs Pro: offer the upgrade, then publishing again.
  const [needsPro, setNeedsPro] = useState(false)
  // Paused by the spending limit: the way back is raising it.
  const [capped, setCapped] = useState(false)
  const [url, setUrl] = useState<string | null>(null)
  const domains = useDomains(projectId, updating)
  const startSignIn = useGitHub((s) => s.startSignIn)
  // A new site beyond Pro's included ones costs extra each month: say so before publishing.
  const plan = useHostingPlan(!updating)

  // Is the name free? Checked a moment after typing stops.
  const [typed, setTyped] = useState(name)
  useEffect(() => {
    const t = setTimeout(() => setTyped(name), 400)
    return () => clearTimeout(t)
  }, [name])
  const nameQ = useQuery({
    queryKey: ['hosting', 'name', typed],
    queryFn: () => unwrap(window.forge.hosting.check(typed)),
    enabled: !updating,
    staleTime: 0,
    gcTime: 60_000,
    // The last answer stays up while the next name is checked.
    placeholderData: keepPreviousData
  })
  const check: Check = updating
    ? { state: 'idle' }
    : nameQ.isFetching
      ? { state: 'checking' }
      : nameQ.error
        ? { state: 'bad', reason: nameQ.error.message }
        : !nameQ.data
          ? { state: 'idle' }
          : nameQ.data.available
            ? { state: 'ok', reason: nameQ.data.mine ? 'You already use this name.' : null }
            : { state: 'bad', reason: nameQ.data.reason }

  const extraSite =
    !updating && !nameQ.data?.mine && plan?.plan === 'pro' && plan.sites
      ? plan.sites.used >= plan.sites.included
        ? { nth: plan.sites.used + 1, price: plan.sites.extraPrice }
        : null
      : null

  useEffect(
    () =>
      window.forge.hosting.onProgress((p) => {
        if (p.projectId === projectId) setStep(p.step || null)
      }),
    [projectId]
  )

  const go = async (): Promise<void> => {
    setError(null)
    setNeedsPro(false)
    setCapped(false)
    setStep('Starting…')
    const res = await window.forge.hosting.publish(projectId, name)
    setStep(null)
    if (!res.success) {
      setNeedsPro(res.error.code === 'upgrade')
      setCapped(res.error.code === 'cap')
      return setError(res.error.message)
    }
    setUrl(res.data.url)
    onDone()
  }

  return (
    <Popover
      anchor={anchor}
      onClose={onClose}
      busy={!!step}
      width={420}
      label={url ? 'Your site is live' : updating ? 'Update your live site' : 'Publish your site'}
    >
      <div className="modal-head">
        <Icon name="globe" size={20} />
        <h2 className="h2" id="pub-t">
          {url ? 'Your site is live' : updating ? 'Update your live site' : 'Publish your site'}
        </h2>
        <IconButton title="Close" disabled={!!step} onClick={onClose}>
          <Icon name="close" />
        </IconButton>
      </div>
      <div className="modal-body">
        {url ? (
          <>
            <div className="pub-url">
              <Icon name="pass-filled" className="ok" />
              <a className="link" onClick={() => void window.forge.hosting.open(projectId)}>
                {url.replace('https://', '')}
              </a>
            </div>
            <DomainList domains={domains} />
            <p className="muted" style={{ margin: 0 }}>
              Anyone with the link can see it. It can take a minute to appear the first time.
              Publish again whenever you want the changes you make in Forge to go live.
            </p>
          </>
        ) : !status.githubConnected ? (
          <>
            <p style={{ margin: 0 }}>
              Publishing uses your GitHub sign-in to know which sites are yours. It&apos;s free and
              takes a minute.
            </p>
            <Button
              onClick={() => {
                onClose()
                void startSignIn()
              }}
            >
              <Icon name="github" size={14} /> Connect GitHub
            </Button>
          </>
        ) : (
          <>
            <p className="muted" style={{ margin: 0 }}>
              {updating
                ? 'Forge builds your site again and replaces the live version.'
                : 'Forge builds your site and puts it online with a free address.'}
            </p>
            <label className="field">
              <span>Address</span>
              <div className="pub-name">
                <span className="muted">https://</span>
                <input
                  className="input"
                  value={name}
                  disabled={updating || !!step}
                  autoFocus={!updating}
                  aria-label="Site name"
                  onChange={(e) =>
                    setName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))
                  }
                />
                <span className="muted">{SUFFIX}</span>
              </div>
            </label>
            {!updating && (
              <small className={check.state === 'bad' ? 'bad' : 'muted'}>
                {check.state === 'checking' && 'Checking…'}
                {check.state === 'ok' && (check.reason ?? 'Available.')}
                {check.state === 'bad' && check.reason}
              </small>
            )}
            {updating && domains.length > 0 && (
              <>
                <span className="muted" style={{ fontSize: 12 }}>
                  Also on your own domain:
                </span>
                <DomainList domains={domains} />
              </>
            )}
            <div className="callout" hidden={domains.length > 0}>
              <Icon name="info" />
              <div>
                {updating
                  ? 'Want your own domain, like www.bakery.com? Open the site menu (the arrow next to Live) and choose Your own domain.'
                  : 'After publishing, you can put the site on your own domain, like www.bakery.com, with Forge Pro.'}
              </div>
            </div>
            {extraSite && (
              <div className="callout">
                <Icon name="credit-card" />
                <div>
                  This is your {ordinal(extraSite.nth)} site. Each additional site is{' '}
                  {dollars(extraSite.price)} a month, added to your next invoice.
                </div>
              </div>
            )}
            {step && (
              <div className="thinking">
                <Icon name="loading" spin /> {step}
              </div>
            )}
          </>
        )}
        {error && <div className="msg-error">{error}</div>}
        {needsPro && (
          <p className="muted" style={{ margin: 0 }}>
            Forge Pro hosts bigger sites. See the plans, then click Publish again once you&apos;re
            on Pro.
          </p>
        )}
      </div>
      <div className="modal-foot">
        {url ? (
          <>
            <Button variant="secondary" onClick={onClose}>
              Done
            </Button>
            <Button onClick={() => void window.forge.hosting.open(projectId)}>
              <Icon name="link-external" size={14} /> Open site
            </Button>
          </>
        ) : (
          status.githubConnected && (
            <>
              <Button variant="secondary" disabled={!!step} onClick={onClose}>
                Cancel
              </Button>
              {capped && (
                <Button
                  variant="secondary"
                  onClick={() => useUi.getState().openBilling('usage', null)}
                >
                  <Icon name="credit-card" size={14} /> Spending limit
                </Button>
              )}
              {needsPro && (
                <Button
                  variant="secondary"
                  className="btn-upgrade"
                  onClick={() => useUi.getState().openBilling('plan', error)}
                >
                  <Icon name="star-full" size={14} /> See plans
                </Button>
              )}
              <Button
                disabled={!!step || (!updating && check.state !== 'ok')}
                onClick={() => void go()}
              >
                <Icon name="rocket" size={14} />{' '}
                {updating
                  ? 'Update site'
                  : extraSite
                    ? `Publish for ${dollars(extraSite.price)}/month`
                    : 'Publish'}
              </Button>
            </>
          )
        )}
      </div>
    </Popover>
  )
}

/** "Publish" in the project's tab bar; once live, the site's address with a small menu. */
export function PublishButton({ projectId }: { projectId: string }): React.JSX.Element | null {
  const status = useHostingStatus(projectId)
  const [dialog, setDialog] = useState(false)
  const [domains, setDomains] = useState(false)
  const [menu, setMenu] = useState<{ top: number; right: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmOff, setConfirmOff] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const siteDomains = useDomains(projectId, !!status?.site && !!menu)
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null)

  // Published, unpublished: every view of this site looks again (the Analytics tab too).
  // Each AI change saves a version, which also refreshes it (lib/query-events.ts).
  const load = (): void => void refreshHosting(projectId)

  // The plan shows in the site menu; asked for when the menu opens.
  const plan = useHostingPlan(!!menu)

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent): void => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setMenu(null)
        setConfirmOff(false)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menu])

  if (!status) return null
  const site = status.site
  const openMenu = (e: React.MouseEvent): void => {
    const r = (e.currentTarget.parentElement ?? e.currentTarget).getBoundingClientRect()
    setMenu({ top: r.bottom + 4, right: Math.max(8, window.innerWidth - r.right) })
  }

  return (
    <span ref={setAnchor} className="pub-anchor">
      {site && status.hasChanges ? (
        // Changes since the last publish: one click puts them live; the arrow has the rest.
        <span className="split-btn">
          <Button
            style={{ height: 24 }}
            title={`Put your latest changes live on ${site.url.replace('https://', '')}`}
            onClick={() => setDialog((d) => !d)}
          >
            <Icon name="rocket" size={14} /> Publish changes
          </Button>
          <Button
            style={{ height: 24 }}
            title="Site options"
            aria-label="Site options"
            onClick={(e) => openMenu(e)}
          >
            <Icon name="chevron-down" size={12} />
          </Button>
        </span>
      ) : site ? (
        <button
          type="button"
          className="pub-live"
          title={`Live and up to date: ${site.url}`}
          onClick={(e) => openMenu(e)}
        >
          <span className="dot" />
          Live
          <Icon name="chevron-down" size={12} />
        </button>
      ) : (
        <Button style={{ height: 24 }} onClick={() => setDialog((d) => !d)}>
          <Icon name="rocket" size={14} /> Publish
        </Button>
      )}
      {menu &&
        site &&
        createPortal(
          <div
            ref={menuRef}
            className="menu"
            style={{
              position: 'fixed',
              top: menu.top,
              right: menu.right,
              left: 'auto',
              width: 280
            }}
          >
            <div className="menu-label">{site.url.replace('https://', '')}</div>
            {siteDomains.map((d) => (
              <div key={d.hostname} className="menu-label">
                {d.hostname} · {domainNote(d)}
              </div>
            ))}
            <button
              type="button"
              className="menu-row"
              onClick={() => (setMenu(null), void window.forge.hosting.open(projectId))}
            >
              <Icon name="link-external" size={14} />
              <span className="menu-text">Open site</span>
            </button>
            <button
              type="button"
              className="menu-row"
              onClick={() => (setMenu(null), setDialog(true))}
            >
              <Icon name="cloud-upload" size={14} />
              <span className="menu-text">
                Update site<small>Put your latest changes live.</small>
              </span>
            </button>
            <button
              type="button"
              className="menu-row"
              onClick={() => (setMenu(null), setDomains(true))}
            >
              <Icon name="globe" size={14} />
              <span className="menu-text">
                Your own domain
                <small>
                  {plan?.plan === 'free'
                    ? 'Like www.bakery.com. Part of Pro.'
                    : 'Connect a domain like www.bakery.com.'}
                </small>
              </span>
            </button>
            <div className="menu-sep" />
            <button
              type="button"
              className={cn('menu-row', plan?.plan === 'free' && 'menu-upgrade')}
              onClick={() => {
                setMenu(null)
                useUi.getState().openBilling('plan')
              }}
            >
              <Icon name={plan?.plan === 'pro' ? 'credit-card' : 'star-full'} size={14} />
              <span className="menu-text">
                {!plan
                  ? 'Hosting plan…'
                  : plan.plan === 'pro'
                    ? 'Plan & billing'
                    : 'Upgrade to Pro'}
                <small>
                  {!plan
                    ? 'Checking your plan.'
                    : plan.plan === 'pro'
                      ? plan.cancelsAtPeriodEnd && plan.renewsAt
                        ? `Pro ends ${new Date(plan.renewsAt).toLocaleDateString()}.`
                        : plan.status === 'past_due'
                          ? 'Pro: your last payment failed. Update your card.'
                          : `Pro${plan.renewsAt ? `, renews ${new Date(plan.renewsAt).toLocaleDateString()}` : ''}. Usage, invoices, card.`
                      : 'You’re on Free. See what Pro adds.'}
                </small>
              </span>
            </button>
            <div className="menu-sep" />
            <button
              type="button"
              className="menu-row"
              disabled={busy}
              onClick={async () => {
                // Asks once: the site goes offline and its address is freed.
                if (!confirmOff) return setConfirmOff(true)
                setBusy(true)
                const r = await window.forge.hosting.unpublish(projectId)
                setBusy(false)
                setMenu(null)
                setConfirmOff(false)
                if (r.success) load()
              }}
            >
              <Icon name="circle-slash" size={14} />
              <span className="menu-text">
                {confirmOff ? 'Click again to unpublish' : 'Unpublish'}
                <small>Takes the site offline and frees its address.</small>
              </span>
            </button>
          </div>,
          document.body
        )}
      {domains && (
        <DomainsDialog projectId={projectId} anchor={anchor} onClose={() => setDomains(false)} />
      )}
      {dialog && (
        <PublishDialog
          projectId={projectId}
          status={status}
          anchor={anchor}
          onClose={() => setDialog(false)}
          onDone={load}
        />
      )}
    </span>
  )
}
