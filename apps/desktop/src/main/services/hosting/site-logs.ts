import type { SiteLogEvent, SiteLogHistory } from '@shared/models'
import { cloud } from './cloud-client'
import { formatHistory } from './history-format'
import { publishedSite } from './site-record'

/** What Forge Cloud returns for GET /v1/sites/:name/logs (apps/cloud/src/site-logs.ts). */
interface Page {
  events: SiteLogEvent[]
  from: number
  to: number
  more: boolean
}

/** The site's kept log between `from` and `to` (Unix ms), as lines, oldest first. */
export async function siteLogHistory(
  projectId: string,
  range: { from: number; to: number }
): Promise<SiteLogHistory> {
  const site = publishedSite(projectId)
  if (!site) throw new Error('This project isn’t published yet.')
  const page = await cloud<Page>(
    `/v1/sites/${encodeURIComponent(site.name)}/logs?from=${range.from}&to=${range.to}`
  )
  const oldest = page.events.length ? Math.min(...page.events.map((e) => e.time)) : null
  return {
    lines: formatHistory(page.events),
    from: page.from,
    to: page.to,
    more: page.more,
    oldest
  }
}
