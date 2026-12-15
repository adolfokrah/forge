import { Button } from '@renderer/components/ui/button'
import { DialogClose, DialogFooter } from '@renderer/components/ui/dialog'
import { FOOTER, HELP, PRIMARY, SECONDARY } from '@renderer/lib/dialog-classes'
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
  free,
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
  /** Publishing this site costs nothing (said on the left). */
  free: boolean
  openSite: () => void
  openLimit: () => void
  openPlans: () => void
  go: () => Promise<void>
}): React.JSX.Element {
  if (url)
    return (
      <DialogFooter className={FOOTER}>
        <DialogClose asChild>
          <Button variant="outline" size="sm" className={SECONDARY}>
            Done
          </Button>
        </DialogClose>
        {/* Opening the site is the last step: the dialog closes too. */}
        <DialogClose asChild>
          <Button size="sm" className={PRIMARY} onClick={openSite}>
            Open site
          </Button>
        </DialogClose>
      </DialogFooter>
    )
  return (
    <DialogFooter className={FOOTER}>
      {free && <span className={HELP}>Free</span>}
      <DialogClose asChild>
        <Button variant="outline" size="sm" className={SECONDARY} disabled={!!step}>
          Cancel
        </Button>
      </DialogClose>
      {githubConnected && capped && (
        <Button variant="outline" size="sm" className={SECONDARY} onClick={openLimit}>
          Spending limit
        </Button>
      )}
      {githubConnected && needsPro && (
        <Button variant="outline" size="sm" className={SECONDARY} onClick={openPlans}>
          See plans
        </Button>
      )}
      {githubConnected && (
        <Button
          size="sm"
          className={PRIMARY}
          disabled={!!step || (!updating && (check.state !== 'ok' || !ready))}
          onClick={() => void go()}
        >
          {updating
            ? 'Update site'
            : extraSite
              ? `Publish for ${dollars(extraSite.price)}/month`
              : 'Publish'}
        </Button>
      )}
    </DialogFooter>
  )
}
