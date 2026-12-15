import type { SiteDomain } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import { useDomainCheck } from '@renderer/queries/hosting'
import { recordsOf } from '../lib/dns-names'
import { STATE } from '../lib/domain-state'
import { Record } from './Record'

/** Right after publishing onto a domain: where it's up to, and the records to add. */
export function DomainSetup({
  projectId,
  d,
  onChecked
}: {
  projectId: string
  d: SiteDomain
  onChecked: (d: SiteDomain) => void
}): React.JSX.Element {
  const check = useDomainCheck(projectId)
  return (
    <section className="domain-row">
      <header>
        <a
          className="link"
          onClick={() => d.state === 'live' && window.open(`https://${d.hostname}`)}
        >
          {d.hostname}
        </a>
        <span className={cn('domain-state', d.state)}>
          <Icon name={STATE[d.state].icon} size={12} spin={d.state === 'certificate'} />
          {STATE[d.state].label}
        </span>
      </header>
      <p className="muted">{d.message}</p>
      {d.state !== 'live' && (
        <>
          <p className="muted">
            Add these records where you bought the domain (its DNS settings). Forge checks them for
            you; the site menu (the arrow next to Live) shows them again any time.
          </p>
          {recordsOf(d).map((r) => (
            <Record key={`${r.type}:${r.name}`} d={d} r={r} />
          ))}
          {(d.state === 'verify' || d.state === 'dns') && (
            <Button
              variant="secondary"
              disabled={check.isPending}
              onClick={() =>
                check.mutate(d.hostname, { onSuccess: (next) => onChecked(next as SiteDomain) })
              }
            >
              <Icon
                name={check.isPending ? 'loading' : 'refresh'}
                spin={check.isPending}
                size={14}
              />{' '}
              Check now
            </Button>
          )}
          {check.error && <div className="msg-error">{check.error.message}</div>}
        </>
      )}
    </section>
  )
}
