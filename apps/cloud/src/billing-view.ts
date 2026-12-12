// Shapes a usage report into what the app's Usage page and test email show. Pure.

import { LIMITS, type Invoice } from './billing'
import { siteUrl } from './names'
import type { SiteRecord } from './sites'
import type { UsageReport } from './usage'

/** The answer of GET /v1/billing/usage, from the month's report and the caller's sites. */
export function usageView(
  report: UsageReport,
  sites: SiteRecord[],
  extraSites: { peak: number; billable: number; cents: number },
  invoices: Invoice[],
  env: { SUBDOMAIN: string; SITES_DOMAIN?: string }
): Record<string, unknown> {
  return {
    period: report.period,
    plan: report.plan,
    limitBytes: LIMITS[report.plan].serverBytes,
    allowance: report.allowance,
    overage: report.overage,
    current: report.current,
    estimate: report.estimate,
    daily: report.daily,
    paused: report.paused,
    pauseReason: report.pauseReason,
    cap: report.cap,
    extraSites,
    sites: sites
      .map((s) => ({
        name: s.name,
        url: siteUrl(s.name, env),
        serverBytes: s.serverBytes ?? null,
        ...(report.bySite.get(s.name) ?? { requests: 0, errors: 0, cpuMs: 0 })
      }))
      .sort((a, b) => b.requests - a.requests),
    invoices
  }
}

/** The body of the sample usage email, with this month's numbers so far. */
export function testAlertText(r: UsageReport): string {
  const fmt = (n: number): string => Math.round(n).toLocaleString('en-US')
  return `This is a test. Real emails like this arrive when your sites reach 80% of what your plan includes, go over it, or get paused.\n\nThis month so far:\nServer requests: ${fmt(r.current.requests.used)} of ${fmt(r.current.requests.included)} included\nServer time: ${fmt(r.current.cpuMs.used)} ms of ${fmt(r.current.cpuMs.included)} ms included\nExtra charges so far: $${(r.current.cents / 100).toFixed(2)}`
}
