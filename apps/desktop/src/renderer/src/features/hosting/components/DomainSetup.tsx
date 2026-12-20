import type { SiteDomain } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Alert, AlertDescription } from '@renderer/components/ui/alert'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { useDomainSetup } from '../hooks/useDomainSetup'
import { domainSteps, needsRecords } from '../lib/domain-steps'
import { DomainStepRow } from './DomainStepRow'
import { DomainRecords } from './DomainRecords'
import { CheckingCard } from './CheckingCard'

/** Right after publishing onto a domain: its steps, the records to add, and Check now. */
export function DomainSetup({
  projectId,
  d,
  onChecked
}: {
  projectId: string
  d: SiteDomain
  onChecked: (d: SiteDomain) => void
}): React.JSX.Element {
  const { checking, error, checkNow, openDomain } = useDomainSetup(projectId, onChecked)
  const steps = domainSteps(d)
  return (
    <section className="grid gap-[10px] text-[14px] leading-[1.6]">
      <div className="flex items-center gap-2">
        <Button
          variant="link"
          className="h-auto p-0 text-[14px] font-medium text-paper"
          disabled={d.state !== 'live'}
          onClick={() => openDomain(d.hostname)}
        >
          {d.hostname}
        </Button>
        <span className="min-w-0 flex-1 truncate text-[13px] text-text-faint">{d.message}</span>
        {(d.state === 'verify' || d.state === 'dns') && (
          <Button size="sm" disabled={checking} onClick={() => checkNow(d.hostname)}>
            {checking && <Spinner className="size-[14px]" />} Check now
          </Button>
        )}
      </div>
      {steps.slice(0, 2).map((s, i) => (
        <DomainStepRow key={s.title} step={s} n={i + 1} />
      ))}
      {needsRecords(d) && <DomainRecords domains={[d]} />}
      {(d.state === 'verify' || d.state === 'dns') && <CheckingCard />}
      <DomainStepRow step={steps[2]} n={3} />
      {error && (
        <Alert variant="destructive" className="border-line">
          <Icon name="warning" />
          <AlertDescription className="text-[13px]">{error}</AlertDescription>
        </Alert>
      )}
    </section>
  )
}
