import { Check } from '@phosphor-icons/react'
import type { SiteDomain } from '@shared/models'
import { FixWithForgeButton } from '@renderer/components/FixWithForgeButton'
import { Item, ItemGroup } from '@renderer/components/ui/item'
import { cn } from '@renderer/lib/cn'
import { BODY, ERROR, LIST, LIST_ROW } from '@renderer/lib/dialog-classes'
import { DomainList } from './DomainList'
import { DomainSetup } from './DomainSetup'

/** The publish dialog once the site is up: its link, its domain, and any problem. */
export function PublishLive({
  projectId,
  url,
  connected,
  setConnected,
  domains,
  domainError,
  problem,
  openSite,
  logs,
  onClose
}: {
  projectId: string
  url: string
  connected: SiteDomain | null
  setConnected: (d: SiteDomain) => void
  domains: SiteDomain[]
  domainError: string | null
  problem: string | null
  openSite: () => void
  logs: () => string
  onClose: () => void
}): React.JSX.Element {
  return (
    <>
      <ItemGroup className={LIST}>
        <Item asChild className={cn(LIST_ROW, 'w-full text-left hover:bg-ink-3')}>
          <button type="button" onClick={openSite}>
            <Check aria-hidden className="size-[14px] text-brand" weight="bold" />
            <span className="flex-1 font-mono text-[13px]">{url.replace('https://', '')}</span>
          </button>
        </Item>
      </ItemGroup>
      {connected ? (
        <DomainSetup projectId={projectId} d={connected} onChecked={setConnected} />
      ) : (
        <DomainList domains={domains} />
      )}
      {domainError && (
        <p className={ERROR}>
          The site is live, but its domain wasn’t connected: {domainError} Open the site menu (the
          arrow next to Live) and choose Your own domain to try again.
        </p>
      )}
      {problem ? (
        <>
          <p className={ERROR}>{problem}</p>
          <div>
            <FixWithForgeButton
              projectId={projectId}
              problem={`The published site answers with an error. ${problem}`}
              details={() => `Site: ${url}\n\n${logs()}`}
              onAsked={onClose}
            />
          </div>
        </>
      ) : (
        <p className={BODY}>
          Anyone with the link can see it. It can take a minute to appear the first time. Publish
          again whenever you want the changes you make in Forge to go live.
        </p>
      )}
    </>
  )
}
