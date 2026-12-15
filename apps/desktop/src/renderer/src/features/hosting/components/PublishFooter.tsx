import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { dollars } from '../lib/money'
import type { Check } from '../types'

/** The publish dialog's buttons: done and open, or cancel, the way past a limit, and publish. */
export function PublishFooter({
  url,
  githubConnected,
  updating,
  step,
  check,
  ready,
  capped,
  needsPro,
  extraSite,
  onClose,
  openSite,
  openLimit,
  openPlans,
  go
}: {
  url: string | null
  githubConnected: boolean
  updating: boolean
  step: string | null
  check: Check
  /** False while the address choice isn't complete (a domain still being typed, or needing Pro). */
  ready: boolean
  capped: boolean
  needsPro: boolean
  extraSite: { nth: number; price: number } | null
  onClose: () => void
  openSite: () => void
  openLimit: () => void
  openPlans: () => void
  go: () => Promise<void>
}): React.JSX.Element {
  return (
    <div className="modal-foot">
      {url ? (
        <>
          <Button variant="secondary" onClick={onClose}>
            Done
          </Button>
          <Button onClick={openSite}>
            <Icon name="link-external" size={14} /> Open site
          </Button>
        </>
      ) : (
        githubConnected && (
          <>
            <Button variant="secondary" disabled={!!step} onClick={onClose}>
              Cancel
            </Button>
            {capped && (
              <Button variant="secondary" onClick={openLimit}>
                <Icon name="credit-card" size={14} /> Spending limit
              </Button>
            )}
            {needsPro && (
              <Button variant="secondary" className="btn-upgrade" onClick={openPlans}>
                <Icon name="star-full" size={14} /> See plans
              </Button>
            )}
            <Button
              disabled={!!step || (!updating && (check.state !== 'ok' || !ready))}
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
  )
}
