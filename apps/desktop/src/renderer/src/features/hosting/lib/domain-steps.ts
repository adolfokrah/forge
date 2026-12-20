import type { SiteDomain } from '@shared/models'
import { providerName, recordsOf } from './dns-names'

/** Where one step of connecting a domain is: finished, the one to do now, or still ahead. */
export type StepState = 'done' | 'current' | 'todo'

/** One step in the domain dialog's list (frames split-domain: .stp). */
export interface DomainStep {
  title: string
  detail: string
  state: StepState
}

/** Whether the records still need adding or checking (the table and "Check now" show). */
export const needsRecords = (d: SiteDomain): boolean =>
  d.state === 'verify' || d.state === 'dns' || d.state === 'failed'

/** The three steps of connecting a domain, and where this one is up to. `names` is what "Domain added" lists. */
export function domainSteps(d: SiteDomain, names: string = d.hostname): DomainStep[] {
  const count = recordsOf(d).length
  return [
    { title: 'Domain added', detail: names, state: 'done' },
    {
      title: 'Point it to Forge',
      detail:
        count > 2
          ? 'Add these records where you bought the domain (its DNS settings). Forge checks them for you.'
          : count === 2
            ? 'Add these two records where you bought the domain (its DNS settings). Forge checks them for you.'
            : 'Add this record where you bought the domain (its DNS settings). Forge checks it for you.',
      state: needsRecords(d) ? 'current' : 'done'
    },
    {
      title: d.state === 'live' ? 'Live' : 'Secure it with https',
      detail:
        d.state === 'live'
          ? 'https is set up and renews by itself.'
          : d.state === 'certificate'
            ? 'Your records are in. Forge is getting the https certificate now.'
            : 'Forge sets up https for you once the records are in.',
      state: d.state === 'live' ? 'done' : d.state === 'certificate' ? 'current' : 'todo'
    }
  ]
}

/** One row of the records table: what to type at the domain company. */
export interface RecordRow {
  type: string
  name: string
  /** The full name, for providers that want it. */
  full: string
  value: string
}

/** The records to add, with names the way domain companies want them. */
export function recordRows(d: SiteDomain): RecordRow[] {
  return recordsOf(d).map((r) => {
    // Derived from the domain itself, so a subdomain always gets its own host
    // (shop.example.com → shop, not whatever a server happened to send).
    const full = r.type === 'TXT' ? `_forge-verify.${d.hostname}` : d.hostname
    return { type: r.type, name: providerName(full, d), full, value: r.value }
  })
}
