import type { DnsRecord, SiteDomain } from '@shared/models'
import { providerName } from '../lib/dns-names'
import { Copy } from './Copy'

/** One DNS record to add at the domain provider, ready to copy. */
export function Record({ d, r }: { d: SiteDomain; r: DnsRecord }): React.JSX.Element {
  const name = providerName(r.name, d)
  return (
    <div className="dns-record">
      <div>
        <span className="muted">Type</span>
        <code>{r.type}</code>
      </div>
      <div>
        <span className="muted">Name</span>
        <code title={`Some providers want the full name: ${r.name}`}>{name}</code>
        <Copy text={name} />
      </div>
      <div>
        <span className="muted">{r.type === 'TXT' ? 'Value' : 'Value / Points to'}</span>
        <code>{r.value}</code>
        <Copy text={r.value} />
      </div>
    </div>
  )
}
