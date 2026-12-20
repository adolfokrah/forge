import type { SiteDomain } from '@shared/models'
import { needsRecords } from './domain-steps'
import { recordsOf } from './dns-names'

/** How far along each state is; a group is only as far along as its slowest domain. */
const RANK: Record<SiteDomain['state'], number> = {
  failed: 0,
  verify: 1,
  dns: 2,
  certificate: 3,
  live: 4
}

/**
 * One bare domain and its www are one domain to the person: this folds the pair into a single
 * domain for the dialog's steps and status. Its hostname is the first listed (the one they
 * typed), its state the slowest of the pair, and its records those still to add.
 */
export function mergeGroup(members: SiteDomain[]): SiteDomain {
  const slowest = members.reduce((a, b) => (RANK[b.state] < RANK[a.state] ? b : a))
  return {
    ...members[0],
    state: slowest.state,
    message: slowest.message,
    // The root's no-www warning only makes sense for a root that has no www beside it.
    apex: members.length === 1 && members[0].apex,
    records: members.filter(needsRecords).flatMap(recordsOf)
  }
}
