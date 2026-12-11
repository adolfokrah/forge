// Usage counts every server script an owner ran in the month, for the times they ran it:
// `used:<owner>:<month>:<script>` holds [{from, to?}], opened at each publish with server
// code and closed when the site is deleted. Deleting before the bill (or renaming to start a
// fresh total) changes nothing, and a name taken by someone else later in the month is split
// between the two owners by time, never billed to the wrong one.

import { isBillable, type SiteRecord } from '../sites'
import { monthOf, monthRange } from './cost'
import type { MeasuredSite, UseWindow } from './measure'

const usedKey = (owner: number, month: string, script: string): string =>
  `used:${owner}:${month}:${script}`

interface StoredWindow {
  from: string
  to?: string
}

/** Stored windows; records written before windows existed ('1') cover the whole month. */
function parseWindows(value: string | null, month: string): StoredWindow[] {
  if (!value) return []
  const whole = [{ from: monthRange(month).start.toISOString() }]
  if (value === '1') return whole
  try {
    const list = JSON.parse(value) as unknown
    if (Array.isArray(list)) {
      const ok = list.filter(
        (w): w is StoredWindow =>
          !!w && typeof w.from === 'string' && (w.to === undefined || typeof w.to === 'string')
      )
      if (ok.length) return ok
    }
  } catch {
    // unreadable: fall through
  }
  return whole
}

async function keysWith(env: { SITES: KVNamespace }, prefix: string): Promise<string[]> {
  const names: string[] = []
  let cursor: string | undefined
  do {
    const page = await env.SITES.list({ prefix, cursor })
    names.push(...page.keys.map((k) => k.name))
    cursor = page.list_complete ? undefined : page.cursor
  } while (cursor)
  return names
}

// Kept past the month so the bill on the 1st still sees it.
const usedExpiration = (month: string): number =>
  Math.floor(monthRange(month).end.getTime() / 1000) + 70 * 86_400

/**
 * When a script with no record yet this month started running for the owner: since the site
 * went live if that was this month, else the 1st. A site published last month and still up
 * has been running all along, so republishing or deleting it mid-month counts from the 1st.
 */
function firstFrom(month: string, now: Date, runningSince?: string | Date): Date {
  if (runningSince === undefined) return now
  const since = new Date(runningSince).getTime()
  const start = monthRange(month).start.getTime()
  return new Date(Number.isFinite(since) ? Math.min(now.getTime(), Math.max(start, since)) : start)
}

/**
 * Remembers that the owner started running server code under this script name. Pass when the
 * site went live (`runningSince`) for a site that was already up; leave it out for new code.
 */
export async function recordScriptUse(
  env: { SITES: KVNamespace },
  owner: number,
  script: string,
  now = new Date(),
  runningSince?: string | Date
): Promise<void> {
  const month = monthOf(now)
  const key = usedKey(owner, month, script)
  const windows = parseWindows(await env.SITES.get(key), month)
  const last = windows[windows.length - 1]
  if (last && !last.to) return // already running
  windows.push({ from: (windows.length ? now : firstFrom(month, now, runningSince)).toISOString() })
  await env.SITES.put(key, JSON.stringify(windows), { expiration: usedExpiration(month) })
}

/**
 * The owner stopped running this script (the site was deleted): closes the open window. A
 * site still running with no record this month (`runningSince` given) gets one from the 1st.
 */
export async function endScriptUse(
  env: { SITES: KVNamespace },
  owner: number,
  script: string,
  now = new Date(),
  runningSince?: string | Date
): Promise<void> {
  const month = monthOf(now)
  const key = usedKey(owner, month, script)
  const windows = parseWindows(await env.SITES.get(key), month)
  if (!windows.length) {
    if (runningSince === undefined) return
    windows.push({ from: firstFrom(month, now, runningSince).toISOString() })
  }
  const last = windows[windows.length - 1]
  if (last.to) return
  last.to = now.toISOString()
  await env.SITES.put(key, JSON.stringify(windows), { expiration: usedExpiration(month) })
}

/** Undoes a window opened for an upload that then failed or was refused. */
export async function dropScriptUse(
  env: { SITES: KVNamespace },
  owner: number,
  script: string,
  opened: string,
  now = new Date()
): Promise<void> {
  const month = monthOf(now)
  const key = usedKey(owner, month, script)
  const value = await env.SITES.get(key)
  if (!value) return
  const windows = parseWindows(value, month)
  const last = windows[windows.length - 1]
  if (!last || last.to || last.from !== opened) return
  windows.pop()
  if (windows.length)
    await env.SITES.put(key, JSON.stringify(windows), { expiration: usedExpiration(month) })
  else await env.SITES.delete(key)
}

/** The open window's start, if the script is running this month. */
export async function openScriptUse(
  env: { SITES: KVNamespace },
  owner: number,
  script: string,
  now = new Date()
): Promise<string | null> {
  const month = monthOf(now)
  const last = parseWindows(await env.SITES.get(usedKey(owner, month, script)), month).at(-1)
  return last && !last.to ? last.from : null
}

/** Owners who ran server code in a month, whether or not they still have sites. */
export async function ownersWhoRan(env: { SITES: KVNamespace }, month: string): Promise<number[]> {
  const owners = new Set<number>()
  for (const k of await keysWith(env, 'used:')) {
    const [, owner, m] = k.split(':')
    if (m === month) owners.add(Number(owner))
  }
  return [...owners].filter((n) => Number.isFinite(n))
}

const toWindow = (w: StoredWindow): UseWindow => ({
  from: new Date(w.from),
  to: w.to ? new Date(w.to) : null
})

/**
 * What to measure for an owner's month: their sites, plus scripts they ran server code under
 * that month and have since deleted, each limited to the times this owner ran it. Sites with
 * no record count from when they were created (or the 1st).
 */
export async function measuredSites(
  env: { SITES: KVNamespace },
  owner: number,
  live: SiteRecord[],
  month: string
): Promise<MeasuredSite[]> {
  const start = monthRange(month).start
  const ran = new Map<string, UseWindow[]>()
  for (const k of await keysWith(env, `used:${owner}:${month}:`))
    ran.set(
      k.split(':').slice(3).join(':'),
      parseWindows(await env.SITES.get(k), month).map(toWindow)
    )
  const sites: MeasuredSite[] = live.map((s) => {
    const windows = ran.get(s.name)
    if (windows) return { ...s, serverBytes: isBillable(s) ? s.serverBytes : 1, windows }
    const created = Date.parse(s.createdAt)
    const from = Number.isFinite(created) && created > start.getTime() ? new Date(created) : start
    return { ...s, windows: [{ from, to: null }] }
  })
  for (const [script, windows] of ran) {
    if (live.some((s) => s.name === script)) continue
    sites.push({
      name: script,
      owner,
      ownerLogin: '',
      projectId: null,
      serverBytes: 1,
      createdAt: '',
      updatedAt: '',
      windows
    })
  }
  return sites
}
