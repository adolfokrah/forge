import type { SiteDomain } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { domainNote } from '../lib/domain-state'

/** The site's own domains, each with where it's up to; a live one opens on click. */
export function DomainList({ domains }: { domains: SiteDomain[] }): React.JSX.Element | null {
  if (!domains.length) return null
  return (
    <div className="pub-domains">
      {domains.map((d) => (
        <div key={d.hostname} className="pub-url">
          <Icon
            name={d.state === 'live' ? 'pass-filled' : d.state === 'failed' ? 'error' : 'watch'}
            className={cn(d.state === 'live' && 'ok')}
          />
          <a
            className="link"
            onClick={() => d.state === 'live' && window.open(`https://${d.hostname}`)}
          >
            {d.hostname}
          </a>
          <span className="muted">{domainNote(d)}</span>
        </div>
      ))}
    </div>
  )
}
