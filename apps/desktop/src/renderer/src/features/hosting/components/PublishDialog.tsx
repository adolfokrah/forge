import type { HostingStatus } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { Popover } from '@renderer/components/ui/WorkbenchPopover'
import { usePublishSite } from '../hooks/usePublishSite'
import { useHostingActions } from '../hooks/useHostingActions'
import { DomainList } from './DomainList'
import { DomainSetup } from './DomainSetup'
import { PublishForm } from './PublishForm'
import { PublishFooter } from './PublishFooter'
import { FixWithForgeButton } from '@renderer/components/FixWithForgeButton'

/** Publish or update the site: its address, then the live link once it's up. */
export function PublishDialog({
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
  const {
    updating,
    name,
    setName,
    mode,
    setMode,
    domain,
    setDomain,
    domainOk,
    isPro,
    connected,
    setConnected,
    domainError,
    step,
    error,
    needsPro,
    capped,
    url,
    problem,
    domains,
    check,
    extraSite,
    go,
    logs
  } = usePublishSite(projectId, status, onDone)
  const { openSite, openBilling, startSignIn } = useHostingActions()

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
              <a className="link" onClick={() => void openSite(projectId)}>
                {url.replace('https://', '')}
              </a>
            </div>
            {connected ? (
              <DomainSetup projectId={projectId} d={connected} onChecked={setConnected} />
            ) : (
              <DomainList domains={domains} />
            )}
            {domainError && (
              <div className="msg-error">
                The site is live, but its domain wasn’t connected: {domainError} Open the site menu
                (the arrow next to Live) and choose Your own domain to try again.
              </div>
            )}
            {problem ? (
              <>
                <div className="msg-error">{problem}</div>
                <FixWithForgeButton
                  projectId={projectId}
                  problem={`The published site answers with an error. ${problem}`}
                  details={() => `Site: ${url}\n\n${logs()}`}
                  onAsked={onClose}
                />
              </>
            ) : (
              <p className="muted" style={{ margin: 0 }}>
                Anyone with the link can see it. It can take a minute to appear the first time.
                Publish again whenever you want the changes you make in Forge to go live.
              </p>
            )}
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
          <PublishForm
            updating={updating}
            name={name}
            setName={setName}
            step={step}
            check={check}
            domains={domains}
            extraSite={extraSite}
            mode={mode}
            setMode={setMode}
            domain={domain}
            setDomain={setDomain}
            isPro={isPro}
            openPlans={() => openBilling('plan', 'Your own domain is part of Forge Pro.')}
          />
        )}
        {error && <div className="msg-error">{error}</div>}
        {error && !needsPro && !capped && (
          <FixWithForgeButton
            projectId={projectId}
            problem={`Publishing the site failed: ${error}`}
            details={logs}
            onAsked={onClose}
          />
        )}
        {needsPro && (
          <p className="muted" style={{ margin: 0 }}>
            Forge Pro hosts bigger sites. See the plans, then click Publish again once you&apos;re
            on Pro.
          </p>
        )}
      </div>
      <PublishFooter
        url={url}
        githubConnected={status.githubConnected}
        updating={updating}
        step={step}
        check={check}
        ready={domainOk && (mode === 'free' || isPro)}
        capped={capped}
        needsPro={needsPro}
        extraSite={extraSite}
        onClose={onClose}
        openSite={() => void openSite(projectId)}
        openLimit={() => openBilling('usage', null)}
        openPlans={() => openBilling('plan', error)}
        go={go}
      />
    </Popover>
  )
}
