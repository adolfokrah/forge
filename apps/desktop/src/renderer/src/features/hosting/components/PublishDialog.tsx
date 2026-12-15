import type { HostingStatus } from '@shared/models'
import { DialogHead } from '@renderer/components/dialog/DialogHead'
import { Button } from '@renderer/components/ui/button'
import { Dialog, DialogContent } from '@renderer/components/ui/dialog'
import { FixWithForgeButton } from '@renderer/components/FixWithForgeButton'
import { cn } from '@renderer/lib/cn'
import { BODY, CARD, ERROR, PRIMARY } from '@renderer/lib/dialog-classes'
import { usePublishSite } from '../hooks/usePublishSite'
import { useHostingActions } from '../hooks/useHostingActions'
import { PublishForm } from './PublishForm'
import { PublishFooter } from './PublishFooter'
import { PublishLive } from './PublishLive'

/** Publish or update the site: its address, then the live link once it's up. */
export function PublishDialog({
  projectId,
  status,
  onClose,
  onDone
}: {
  projectId: string
  status: HostingStatus
  /** Not used: the dialog is centred now. Kept so callers don't have to change. */
  anchor?: HTMLElement | null
  onClose: () => void
  onDone: () => void
}): React.JSX.Element | null {
  const p = usePublishSite(projectId, status, onDone)
  const { openSite, openBilling, startSignIn } = useHostingActions()
  const live = !!p.url

  return (
    <Dialog open onOpenChange={(open) => !open && !p.step && onClose()}>
      <DialogContent showCloseButton={false} className={cn(CARD, 'sm:max-w-[520px]')}>
        <DialogHead
          title={
            live ? 'Your site is live' : p.updating ? 'Update your live site' : 'Publish your site'
          }
          subtitle={
            live
              ? undefined
              : p.updating
                ? 'Forge builds your site again and replaces the live version.'
                : 'Forge builds your site and puts it online.'
          }
          closeDisabled={!!p.step}
        />
        {p.url ? (
          <PublishLive
            projectId={projectId}
            url={p.url}
            connected={p.connected}
            setConnected={p.setConnected}
            domains={p.domains}
            domainError={p.domainError}
            problem={p.problem}
            openSite={() => void openSite(projectId)}
            logs={p.logs}
            onClose={onClose}
          />
        ) : !status.githubConnected ? (
          <>
            <p className={BODY}>
              Publishing uses your GitHub sign-in to know which sites are yours. It&apos;s free and
              takes a minute.
            </p>
            <div>
              <Button
                size="sm"
                className={PRIMARY}
                onClick={() => {
                  onClose()
                  void startSignIn()
                }}
              >
                Connect GitHub
              </Button>
            </div>
          </>
        ) : (
          <PublishForm
            updating={p.updating}
            name={p.name}
            setName={p.setName}
            step={p.step}
            check={p.check}
            domains={p.domains}
            extraSite={p.extraSite}
            mode={p.mode}
            setMode={p.setMode}
            domain={p.domain}
            setDomain={p.setDomain}
            isPro={p.isPro}
            openPlans={() => openBilling('plan', 'Your own domain is part of Forge Pro.')}
          />
        )}
        {p.error && <p className={ERROR}>{p.error}</p>}
        {p.error && !p.needsPro && !p.capped && (
          <div>
            <FixWithForgeButton
              projectId={projectId}
              problem={`Publishing the site failed: ${p.error}`}
              details={p.logs}
              onAsked={onClose}
            />
          </div>
        )}
        {p.needsPro && (
          <p className={BODY}>
            Forge Pro hosts bigger sites. See the plans, then click Publish again once you&apos;re
            on Pro.
          </p>
        )}
        <PublishFooter
          url={p.url}
          githubConnected={status.githubConnected}
          updating={p.updating}
          step={p.step}
          check={p.check}
          ready={p.domainOk && (p.mode === 'free' || p.isPro)}
          capped={p.capped}
          needsPro={p.needsPro}
          extraSite={p.extraSite}
          free={status.githubConnected && !p.updating && !p.isPro && !p.extraSite}
          openSite={() => void openSite(projectId)}
          openLimit={() => openBilling('usage', null)}
          openPlans={() => openBilling('plan', p.error)}
          go={p.go}
        />
      </DialogContent>
    </Dialog>
  )
}
