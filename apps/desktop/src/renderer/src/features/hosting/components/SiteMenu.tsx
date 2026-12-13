import type { RefObject } from 'react'
import type { HostingPlan, PublishedSite, SiteDomain } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { domainNote } from '../lib/domain-state'
import type { MenuPosition } from '../types'

/** The live site's menu: its addresses, open, update, own domain, plan, and unpublish. */
export function SiteMenu({
  menuRef,
  menu,
  site,
  siteDomains,
  plan,
  busy,
  confirmOff,
  setMenu,
  openSite,
  openDialog,
  openDomains,
  openPlan,
  unpublish
}: {
  menuRef: RefObject<HTMLDivElement | null>
  menu: MenuPosition
  site: PublishedSite
  siteDomains: SiteDomain[]
  plan: HostingPlan | null
  busy: boolean
  confirmOff: boolean
  setMenu: (menu: MenuPosition | null) => void
  openSite: () => void
  openDialog: () => void
  openDomains: () => void
  openPlan: () => void
  unpublish: () => Promise<void>
}): React.JSX.Element {
  return (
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
      <button type="button" className="menu-row" onClick={() => (setMenu(null), openSite())}>
        <Icon name="link-external" size={14} />
        <span className="menu-text">Open site</span>
      </button>
      <button type="button" className="menu-row" onClick={() => (setMenu(null), openDialog())}>
        <Icon name="cloud-upload" size={14} />
        <span className="menu-text">
          Update site<small>Put your latest changes live.</small>
        </span>
      </button>
      <button type="button" className="menu-row" onClick={() => (setMenu(null), openDomains())}>
        <Icon name="globe" size={14} />
        <span className="menu-text">
          Your own domain
          <small>
            {plan?.plan === 'free'
              ? 'Like bakery.com or shop.bakery.com. Part of Pro.'
              : 'Connect a domain like bakery.com or shop.bakery.com.'}
          </small>
        </span>
      </button>
      <div className="menu-sep" />
      <button
        type="button"
        className={cn('menu-row', plan?.plan === 'free' && 'menu-upgrade')}
        onClick={() => {
          setMenu(null)
          openPlan()
        }}
      >
        <Icon name={plan?.plan === 'pro' ? 'credit-card' : 'star-full'} size={14} />
        <span className="menu-text">
          {!plan ? 'Hosting plan…' : plan.plan === 'pro' ? 'Plan & billing' : 'Upgrade to Pro'}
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
      <button type="button" className="menu-row" disabled={busy} onClick={() => void unpublish()}>
        <Icon name="circle-slash" size={14} />
        <span className="menu-text">
          {confirmOff ? 'Click again to unpublish' : 'Unpublish'}
          <small>Takes the site offline and frees its address.</small>
        </span>
      </button>
    </div>
  )
}
