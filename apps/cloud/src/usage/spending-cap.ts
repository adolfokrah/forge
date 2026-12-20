// Pro's spending limit: the most a customer wants to pay on top of the plan each month.
// It caps what they pay from the moment it is set; it can't take back extra usage their
// sites already ran. Forge remembers what was owed when a limit is set, so a limit of $0
// set just before the bill on the 1st doesn't wipe the month.

import { costOf, monthRange } from './cost'

const capKey = (owner: number): string => `cap:${owner}`
const owedKey = (owner: number, month: string): string => `owed:${owner}:${month}`

/** What was already owed for a month when a limit was set, in cents (0: nothing noted). */
const owed = async (env: { SITES: KVNamespace }, owner: number, month: string): Promise<number> =>
  Number((await env.SITES.get(owedKey(owner, month))) ?? 0)

/** The limit in cents; null = no limit. */
export async function spendingCap(
  env: { SITES: KVNamespace },
  owner: number
): Promise<number | null> {
  const v = await env.SITES.get(capKey(owner))
  return v === null ? null : Number(v)
}

/** Saves the limit, or removes it (null). */
export async function saveSpendingCap(
  env: { SITES: KVNamespace },
  owner: number,
  cents: number | null
): Promise<void> {
  if (cents === null) await env.SITES.delete(capKey(owner))
  else await env.SITES.put(capKey(owner), String(cents))
}

/**
 * The most a month's extra usage is billed: the limit, but never less than what was already
 * owed when the limit was set. null = no limit.
 */
export async function billLimit(
  env: { SITES: KVNamespace },
  owner: number,
  month: string
): Promise<number | null> {
  const cap = await spendingCap(env, owner)
  if (cap === null) return null
  return Math.max(cap, await owed(env, owner, month))
}

/**
 * Called before a new limit is saved: remembers what the month's usage so far costs under
 * the limit that applied until now, so the new limit can't lower it.
 */
export async function keepOwed(
  env: { SITES: KVNamespace },
  owner: number,
  month: string,
  used: { requests: number; cpuMs: number }
): Promise<void> {
  const until = await billLimit(env, owner, month)
  const cents = Math.min(costOf('pro', used).cents, until ?? Infinity)
  if (cents <= (await owed(env, owner, month))) return
  // Kept past the month so the bill on the 1st still sees it.
  const expiration = Math.floor(monthRange(month).end.getTime() / 1000) + 70 * 86_400
  await env.SITES.put(owedKey(owner, month), String(cents), { expiration })
}

/**
 * True when extra usage has reached the limit. Only extra usage can reach it: with a limit
 * of $0, sites pause once the plan's allowance is used up, not before.
 */
export function capReached(used: { requests: number; cpuMs: number }, cap: number | null): boolean {
  if (cap === null) return false
  const bill = costOf('pro', used)
  return bill.requests.extra + bill.cpuMs.extra > 0 && bill.cents >= cap
}
