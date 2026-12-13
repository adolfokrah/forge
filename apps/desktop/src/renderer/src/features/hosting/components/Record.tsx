import type { DnsRecord, SiteDomain } from '@shared/models'
import { providerName } from '../lib/dns-names'
import { Copy } from './Copy'

/** One DNS record to add at the domain provider, ready to copy. */
export function Record({ d, r }: { d: SiteDomain; r: DnsRecord }): React.JSX.Element {
  // Derive the name from the domain itself, so a subdomain always gets its own host
  // (shop.example.com → shop, not whatever a server happened to send).
  const full = r.type === 'TXT' ? `_forge-verify.${d.hostname}` : d.hostname
  const name = providerName(full, d)
  return (
    <div className="dns-record">
      <div>
        <span className="muted">Type</span>
        <code>{r.type}</code>
      </div>
      <div>
        <span className="muted">Name</span>
        <code title={`Some providers want the full name: ${full}`}>{name}</code>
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
