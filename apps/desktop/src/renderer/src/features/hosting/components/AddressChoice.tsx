import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import type { AddressMode } from '../hooks/usePublishSite'

/** For a new site: its free address, or straight onto the person's own domain (Pro). */
export function AddressChoice({
  mode,
  setMode,
  domain,
  setDomain,
  isPro,
  disabled,
  openPlans
}: {
  mode: AddressMode
  setMode: (mode: AddressMode) => void
  domain: string
  setDomain: (domain: string) => void
  isPro: boolean
  disabled: boolean
  openPlans: () => void
}): React.JSX.Element {
  return (
    <>
      <div className="seg text" role="tablist" aria-label="Where the site goes">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'free'}
          className={cn(mode === 'free' && 'on')}
          disabled={disabled}
          onClick={() => setMode('free')}
        >
          Free address
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'domain'}
          className={cn(mode === 'domain' && 'on')}
          disabled={disabled}
          onClick={() => setMode('domain')}
        >
          Your own domain
        </button>
      </div>
      {mode === 'domain' && (
        <>
          <label className="field">
            <span>Your domain</span>
            <input
              className="input"
              value={domain}
              disabled={disabled}
              autoFocus
              placeholder="bakery.com or shop.bakery.com"
              aria-label="Your domain"
              onChange={(e) => setDomain(e.target.value)}
            />
          </label>
          {isPro ? (
            <small className="muted">
              Use your main domain (bakery.com) or a subdomain (shop.bakery.com). Forge publishes
              the site, then shows the two records to add where you bought the domain. The free
              address below forwards to your domain once it is live.
            </small>
          ) : (
            <div className="callout">
              <Icon name="star-full" />
              <div>
                Your own domain is part of Forge Pro.{' '}
                <Button variant="secondary" className="btn-upgrade" onClick={openPlans}>
                  See plans
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}
