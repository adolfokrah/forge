import type { SiteDomain } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { domainNote } from '../lib/domain-state'

/** The site's own domains, each with where it's up to; a live one opens on click. */
export function DomainList({ domains }: { domains: SiteDomain[] }): React.JSX.Element | null {
  if (!domains.length) return null
  return (
    <ul className="grid gap-1 text-[12.5px]">
      {domains.map((d) => (
        <li key={d.hostname} className="flex items-center gap-2">
          <Icon
            name={d.state === 'live' ? 'pass-filled' : d.state === 'failed' ? 'error' : 'watch'}
            className={cn('size-[14px] text-text-faint', d.state === 'live' && 'text-brand')}
          />
          <Button
            variant="link"
            className="h-auto p-0 text-[12.5px] font-normal text-paper"
            disabled={d.state !== 'live'}
            onClick={() => window.open(`https://${d.hostname}`)}
          >
            {d.hostname}
          </Button>
          <span className="text-text-faint">{domainNote(d)}</span>
        </li>
      ))}
    </ul>
  )
}
