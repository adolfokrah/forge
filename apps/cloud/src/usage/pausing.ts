// Spending limits and pauses: who is over for the month, and bringing sites back.

import type { Plan } from '../billing'
import { pauseSite, resumeSite, type PauseReason } from '../pause'
import { isBillable, sitesOf, type SiteRecord } from '../sites'
import { monthOf, monthRange, total } from './cost'
import { measure } from './measure'
import { measuredSites } from './script-use'
import { capReached, keepOwed, saveSpendingCap } from './spending-cap'
import type { UsageEnv } from './types'

/* ---------- spending limit (Pro) ---------- */

/** What the owner's billable sites used in a month, up to `until` (or the month's end). */
async function usedIn(
  env: UsageEnv,
  owner: number,
  sites: SiteRecord[],
  month: string,
  until: Date
): Promise<{ requests: number; cpuMs: number }> {
  const measured = await measuredSites(env, owner, sites, month)
  const r = monthRange(month)
  const { bySite } = await measure(env, measured, r.start, until < r.end ? until : r.end)
  return total(bySite, measured)
}

/** Sets or removes Pro's spending limit, and brings back sites it no longer pauses. */
export async function setSpendingCap(
  env: UsageEnv,
  owner: number,
  cents: number | null,
  now = new Date()
): Promise<void> {
  const month = monthOf(now)
  const sites = await sitesOf(env, owner)
  // Sites the old limit paused come back when the new one (or none) no longer stops them.
  const resume = async (): Promise<void> => {
    for (const s of sites.filter((x) => x.pausedFor === 'cap')) await resumeSite(env, s)
    // Only the limit's own mark: a free-plan pause is not this setting's to lift.
    if ((await pausedOwner(env, owner, month)) === 'cap')
      await env.SITES.delete(overKey(owner, month))
  }
  if (cents === null) {
    // Without a limit nothing is owed less and nothing stays paused, so there is nothing
    // to measure: removing it works even when the usage numbers can't be read.
    await saveSpendingCap(env, owner, null)
    return resume()
  }
  const used = await usedIn(env, owner, sites, month, now)
  // A new limit can't take back what the sites already used: note what is owed first.
  await keepOwed(env, owner, month, used)
  // On the 1st, last month may not be billed yet (the daily job does it): the same for it.
  if (now.getUTCDate() === 1) {
    const last = monthOf(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)))
    await keepOwed(env, owner, last, await usedIn(env, owner, sites, last, now))
  }
  await saveSpendingCap(env, owner, cents)
  if (!capReached(used, cents)) await resume()
}

/* ---------- pausing and resuming ---------- */

// Besides pausing each site, the owner is marked as over for the month, so no other way
// of publishing (a new name, or deleting and publishing again) brings server code back.
const overKey = (owner: number, month: string): string => `over:${owner}:${month}`

/** Why the owner's server code is paused this month, if it is. */
export async function pausedOwner(
  env: { SITES: KVNamespace },
  owner: number,
  month: string
): Promise<PauseReason | null> {
  return (await env.SITES.get(overKey(owner, month))) as PauseReason | null
}

/** Brings back sites whose pause no longer applies: a new month, or Pro for free-plan pauses. */
export async function resumeSites(
  env: UsageEnv,
  owner: number,
  plan: Plan,
  now = new Date()
): Promise<void> {
  for (const s of await sitesOf(env, owner)) {
    if (!s.paused) continue
    // A spending-limit pause lasts the month (or until the limit is raised); a free-plan
    // pause lasts the month unless the owner moves to Pro.
    const stillApplies = s.paused === monthOf(now) && (s.pausedFor === 'cap' || plan === 'free')
    if (!stillApplies) await resumeSite(env, s)
  }
  if (plan === 'pro' && (await pausedOwner(env, owner, monthOf(now))) === 'free')
    await env.SITES.delete(overKey(owner, monthOf(now)))
}

/** Marks the owner as over for the month and pauses their server sites; returns their names. */
export async function pauseServerSites(
  env: UsageEnv,
  owner: number,
  sites: SiteRecord[],
  reason: PauseReason,
  now: Date
): Promise<string[]> {
  const month = monthOf(now)
  // Until the end of the month (a day's margin for the clock).
  const expiration = Math.floor(monthRange(month).end.getTime() / 1000) + 86_400
  await env.SITES.put(overKey(owner, month), reason, { expiration })
  const paused: string[] = []
  for (const s of sites.filter((x) => isBillable(x) && x.paused !== month)) {
    await pauseSite(env, s, reason, month)
    paused.push(s.name)
  }
  return paused
}
