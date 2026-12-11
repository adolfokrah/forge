import type { SiteDomain } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { dollars, ordinal } from '../lib/money'
import type { Check } from '../types'
import { SUFFIX } from '../lib/constants'
import { DomainList } from './DomainList'

/** The publish form: the address, whether it's free, own domains, the price and progress. */
export function PublishForm({
  updating,
  name,
  setName,
  step,
  check,
  domains,
  extraSite
}: {
  updating: boolean
  name: string
  setName: (name: string) => void
  step: string | null
  check: Check
  domains: SiteDomain[]
  extraSite: { nth: number; price: number } | null
}): React.JSX.Element {
  return (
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
            onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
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
  )
}
