// Reading what sites used from Cloudflare's analytics.

import { graphql, type CfEnv } from '../cf'
import { workerName } from '../names'
import { isBillable, type SiteRecord } from '../sites'
import type { Used } from './cost'

/** When an owner ran a site's script: [from, to); an open `to` runs until now. */
export interface UseWindow {
  from: Date
  to: Date | null
}

/** A site to measure, limited to the times this owner ran it (whole period when unset). */
export type MeasuredSite = SiteRecord & { windows?: UseWindow[] }

type InvocationRows = {
  viewer?: {
    accounts?: {
      workersInvocationsAdaptive?: {
        dimensions: { scriptName: string; date: string }
        sum: { requests: number; errors: number; cpuTimeUs: number }
      }[]
    }[]
  }
}

/**
 * Requests and server time per site and per day, from Cloudflare's analytics. Analytics only
 * know the script name, so each site is counted only within its own windows: a name that
 * changed hands in the month is split between its owners by time.
 */
export async function measure(
  env: CfEnv,
  sites: MeasuredSite[],
  since: Date,
  until: Date
): Promise<{ bySite: Map<string, Used>; daily: Map<string, Used> }> {
  const bySite = new Map<string, Used>()
  const daily = new Map<string, Used>()
  if (!sites.length) return { bySite, daily }
  // One query per distinct time range, covering every script measured over it.
  const groups = new Map<string, { from: Date; to: Date; scripts: Map<string, string> }>()
  for (const s of sites) {
    for (const w of s.windows ?? [{ from: since, to: until }]) {
      const from = new Date(Math.max(since.getTime(), w.from.getTime()))
      const to = new Date(Math.min(until.getTime(), (w.to ?? until).getTime()))
      if (from >= to) continue
      const key = `${from.toISOString()}|${to.toISOString()}`
      const g = groups.get(key) ?? { from, to, scripts: new Map<string, string>() }
      g.scripts.set(workerName(s.name), s.name)
      groups.set(key, g)
    }
  }
  const add = (map: Map<string, Used>, key: string, r: Used): void => {
    const u = map.get(key) ?? { requests: 0, cpuMs: 0, errors: 0 }
    u.requests += r.requests
    u.cpuMs += r.cpuMs
    u.errors += r.errors
    map.set(key, u)
  }
  const billable = new Set(sites.filter(isBillable).map((s) => s.name))
  for (const g of groups.values()) {
    const data = await graphql<InvocationRows>(
      env,
      `
        query ($account: String!, $scripts: [String!], $since: Time!, $until: Time!) {
          viewer {
            accounts(filter: { accountTag: $account }) {
              workersInvocationsAdaptive(
                limit: 10000
                filter: { scriptName_in: $scripts, datetime_geq: $since, datetime_lt: $until }
              ) {
                dimensions {
                  scriptName
                  date
                }
                sum {
                  requests
                  errors
                  cpuTimeUs
                }
              }
            }
          }
        }
      `,
      {
        account: env.ACCOUNT_ID,
        scripts: [...g.scripts.keys()],
        since: g.from.toISOString(),
        until: g.to.toISOString()
      }
    )
    for (const row of data?.viewer?.accounts?.[0]?.workersInvocationsAdaptive ?? []) {
      const site = g.scripts.get(row.dimensions.scriptName)
      if (!site) continue
      const r = {
        requests: row.sum.requests,
        cpuMs: row.sum.cpuTimeUs / 1000,
        errors: row.sum.errors
      }
      add(bySite, site, r)
      if (billable.has(site)) add(daily, row.dimensions.date, r)
    }
  }
  return { bySite, daily }
}
