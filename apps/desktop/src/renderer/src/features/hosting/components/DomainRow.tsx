import type { UseMutationResult } from '@tanstack/react-query'
import type { SiteDomain } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import { recordsOf } from '../lib/dns-names'
import { STATE } from '../lib/domain-state'
import { Record } from './Record'

/** One connected domain: where it's up to, the records to add, checking and removing it. */
export function DomainRow({
  d,
  busy,
  removing,
  check,
  checkNow,
  remove
}: {
  d: SiteDomain
  busy: boolean
  removing: string | null
  check: Pick<UseMutationResult<unknown, Error, string>, 'isPending' | 'variables'>
  checkNow: (hostname: string) => void
  remove: (hostname: string) => Promise<void>
}): React.JSX.Element {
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
        <Button variant="secondary" disabled={busy} onClick={() => void remove(d.hostname)}>
          {removing === d.hostname ? 'Click again to remove' : 'Remove'}
        </Button>
      </header>
      <p className="muted">{d.message}</p>
      {d.state !== 'live' && (
        <>
          <p className="muted">
            {recordsOf(d).length > 1
              ? 'Add these two records where you bought the domain (its DNS settings). Forge checks them for you.'
              : 'At the company you bought the domain from (its DNS settings), add this record:'}
          </p>
          {recordsOf(d).map((r) => (
            <Record key={`${r.type}:${r.name}`} d={d} r={r} />
          ))}
          {(d.state === 'verify' || d.state === 'dns') && (
            <Button
              variant="secondary"
              disabled={busy || check.isPending}
              onClick={() => checkNow(d.hostname)}
            >
              <Icon
                name={check.isPending && check.variables === d.hostname ? 'loading' : 'refresh'}
                spin={check.isPending && check.variables === d.hostname}
                size={14}
              />{' '}
              Check now
            </Button>
          )}
          {d.apex && (
            <div className="callout">
              <Icon name="warning" />
              <div>
                {d.hostname} has no &quot;www&quot;. Many providers don&apos;t allow this kind of
                record there; if yours doesn&apos;t, connect www.{d.hostname} instead and set{' '}
                {d.hostname} to forward to it.
              </div>
            </div>
          )}
        </>
      )}
    </section>
  )
}
