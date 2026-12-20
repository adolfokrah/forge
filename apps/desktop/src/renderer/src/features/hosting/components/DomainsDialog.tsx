import { Icon } from '@renderer/components/ui/Icon'
import { Alert, AlertDescription } from '@renderer/components/ui/alert'
import { Button } from '@renderer/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@renderer/components/ui/dialog'
import { Spinner } from '@renderer/components/ui/spinner'
import { groupDomains } from '@shared/domain-pairs'
import { useOwnDomains } from '../hooks/useOwnDomains'
import { DomainProgress } from './DomainProgress'
import { DomainAddField } from './DomainAddField'

/**
 * Your own domain (Pro), as a centred dialog (frames split-domain): type it, add the DNS
 * records it shows (a TXT that proves it's yours and a CNAME that points it here), and
 * Forge does the rest. `anchor` is kept for callers; the dialog no longer needs it.
 */
export function DomainsDialog({
  projectId,
  onClose
}: {
  projectId: string
  anchor?: HTMLElement | null
  onClose: () => void
}): React.JSX.Element | null {
  const o = useOwnDomains(projectId, onClose)
  const { info, busy, error, isPro } = o

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent
        className="w-[680px] max-h-[calc(100vh-32px)] gap-0 overflow-y-auto leading-[1.6] sm:max-w-[680px]"
        showCloseButton={false}
      >
        <DialogHeader className="flex-row items-start gap-3 text-left">
          <div className="min-w-0 flex-1">
            <DialogTitle className="text-[17px] leading-normal font-medium tracking-[-0.01em]">
              Your own domain
            </DialogTitle>
            <DialogDescription className="text-[13.5px] text-text-muted">
              Show {o.siteName ?? 'this site'} at an address you choose, like yoursite.com.
            </DialogDescription>
          </div>
          <Button
            variant="ghost"
            size="icon-xs"
            title="Close"
            aria-label="Close"
            disabled={busy}
            className="text-text-faint [&_svg:not([class*=size-])]:size-[18px]"
            onClick={onClose}
          >
            <Icon name="close" />
          </Button>
        </DialogHeader>

        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-[18px]">
          {!info && !error && (
            <div className="flex items-center gap-2 text-text-muted">
              <Spinner /> Loading…
            </div>
          )}
          {info && !info.ready && (
            <p className="text-text-muted">
              Connecting your own domain is almost ready on Forge hosting. Your site stays on its
              free address until then.
            </p>
          )}
          {info?.ready && !isPro && (
            <p className="text-text-muted">
              Put this site on your own domain, like <b className="text-paper">shop.bakery.com</b>.
              It&apos;s part of Forge Pro, with https set up and renewed for you.
            </p>
          )}
          {info?.ready && isPro && (
            <>
              {o.canAdd && (
                <DomainAddField
                  label={info.domains.length ? 'Add another domain' : 'Your domain'}
                  host={o.host}
                  setHost={o.setHost}
                  busy={busy}
                  add={() => void o.add()}
                />
              )}
              {groupDomains(info.domains).map((members) => (
                <DomainProgress
                  key={members[0].hostname}
                  members={members}
                  busy={busy}
                  removing={o.removing}
                  openSite={o.openDomain}
                  remove={o.remove}
                />
              ))}
              {o.isPro && (
                <small className="text-[13px] text-text-faint">
                  {o.used} of {info.max} custom domains used on this site
                  {o.siteFull &&
                    `. Forge Pro includes ${info.max} custom domains per site. Remove one to add another.`}
                </small>
              )}
              {!info.domains.length && (
                <p className="text-[13.5px] text-text-muted">
                  Type bakery.com or www.bakery.com: Forge connects both, and one sends visitors to
                  the other. Don&apos;t have one yet? Buy it from any domain company (Namecheap,
                  GoDaddy, Cloudflare…), then connect it here. Your free address keeps working too.
                </p>
              )}
            </>
          )}
          {error && (
            <Alert variant="destructive" className="border-line">
              <Icon name="warning" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="mt-[18px] items-center gap-2 border-t border-line pt-[14px]">
          <Button variant="outline" size="sm" disabled={busy} onClick={onClose}>
            Close
          </Button>
          {(o.needsPro || (info?.ready && !isPro)) && (
            <Button size="sm" onClick={o.upgrade}>
              See plans
            </Button>
          )}
          {o.waiting.length > 0 && (
            <Button
              size="sm"
              disabled={busy || o.checking}
              onClick={() => o.waiting.forEach(o.checkNow)}
            >
              {o.checking && <Spinner className="size-[14px]" />} Check now
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
