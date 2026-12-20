import type { SiteDomain } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Alert, AlertDescription } from '@renderer/components/ui/alert'
import { Button } from '@renderer/components/ui/button'
import { mergeGroup } from '../lib/domain-group'
import { domainSteps, needsRecords } from '../lib/domain-steps'
import { DomainStepRow } from './DomainStepRow'
import { DomainRecords } from './DomainRecords'
import { CheckingCard } from './CheckingCard'
import { DomainLiveCard } from './DomainLiveCard'

/**
 * One connected domain: its name, the steps it's through, the records to add, and Remove.
 * A bare domain and its www are one domain, so they share one card, one table and one status.
 */
export function DomainProgress({
  members,
  busy,
  removing,
  openSite,
  remove
}: {
  /** The domain and, when it has one, the other half of its pair (www or bare). */
  members: SiteDomain[]
  busy: boolean
  removing: string | null
  openSite: (hostname: string) => void
  remove: (hostname: string) => Promise<void>
}): React.JSX.Element {
  const d = mergeGroup(members)
  const others = members.slice(1).map((m) => m.hostname)
  const names = members.map((m) => m.hostname).join(' and ')
  const steps = domainSteps(d, names)
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-[10px]">
      <div className="flex items-center gap-2">
        <Button
          variant="link"
          className="h-auto p-0 text-[14px] font-medium text-paper"
          disabled={d.state !== 'live'}
          onClick={() => openSite(d.hostname)}
        >
          {d.hostname}
        </Button>
        <span className="min-w-0 flex-1 truncate text-[13px] text-text-faint">
          {others.length > 0 && `with ${others.join(', ')}. `}
          {d.state !== 'failed' && d.message}
        </span>
        <Button
          variant="ghost"
          size="xs"
          className="text-[13px] font-normal"
          disabled={busy}
          onClick={() => void remove(d.hostname)}
        >
          {removing === d.hostname
            ? others.length > 0
              ? `Click again to remove ${names}`
              : 'Click again to remove'
            : 'Remove'}
        </Button>
      </div>
      {steps.slice(0, 2).map((s, i) => (
        <DomainStepRow key={s.title} step={s} n={i + 1} />
      ))}
      {needsRecords(d) && <DomainRecords domains={members} />}
      {d.state === 'failed' ? (
        <Alert variant="destructive" className="ml-[34px] w-auto border-line">
          <Icon name="warning" />
          <AlertDescription>
            {d.message || 'Something went wrong. Check the records.'}
          </AlertDescription>
        </Alert>
      ) : (
        needsRecords(d) && <CheckingCard />
      )}
      {needsRecords(d) && d.apex && (
        <Alert className="ml-[34px] w-auto border-line bg-ink-2 px-3 py-[10px]">
          <Icon name="warning" />
          <AlertDescription className="text-[13px] leading-[1.5] text-text-muted">
            {d.hostname} has no &quot;www&quot;. Many providers don&apos;t allow this kind of record
            there; if yours doesn&apos;t, connect www.{d.hostname} instead and set {d.hostname} to
            forward to it.
          </AlertDescription>
        </Alert>
      )}
      <DomainStepRow step={steps[2]} n={3} />
      {d.state === 'certificate' && (
        <CheckingCard
          title="Getting your https certificate…"
          detail="Usually a few minutes. This updates by itself: you can close it and come back."
        />
      )}
      {d.state === 'live' && (
        <DomainLiveCard
          hostname={d.hostname}
          also={others.join(' and ')}
          onOpen={() => openSite(d.hostname)}
        />
      )}
    </section>
  )
}
