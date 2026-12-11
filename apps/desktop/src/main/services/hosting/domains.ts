import type { SiteAnalytics, SiteDomain, SiteDomains } from '@shared/models'
import { cloud } from './cloud-client'
import { publishedSite } from './site-record'

/* ---------- customer domains (Pro) ---------- */

const sitePath = (projectId: string): string => {
  const site = publishedSite(projectId)
  if (!site) throw new Error('Publish the site first, then connect your domain.')
  return `/v1/sites/${encodeURIComponent(site.name)}/domains`
}

/** The domains connected to the project's site. */
export const siteDomains = (projectId: string): Promise<SiteDomains> =>
  cloud<SiteDomains>(sitePath(projectId))

/** Connects one of the person's domains to the project's site. */
export const connectDomain = (projectId: string, hostname: string): Promise<SiteDomain> =>
  cloud<SiteDomain>(sitePath(projectId), { method: 'POST', body: JSON.stringify({ hostname }) })

/** Asks Forge Cloud to look for the domain's TXT proof now. */
export const checkDomain = (projectId: string, hostname: string): Promise<SiteDomain> =>
  cloud<SiteDomain>(`${sitePath(projectId)}/${encodeURIComponent(hostname)}/check`, {
    method: 'POST'
  })

/** Disconnects a domain from the project's site. */
export async function disconnectDomain(projectId: string, hostname: string): Promise<void> {
  await cloud(`${sitePath(projectId)}/${encodeURIComponent(hostname)}`, { method: 'DELETE' })
}

/* ---------- visitors ---------- */

/** Visitor numbers for the project's site over the last `days` days. */
export async function siteAnalytics(projectId: string, days: number): Promise<SiteAnalytics> {
  const site = publishedSite(projectId)
  if (!site) throw new Error('This project isn’t published yet.')
  return cloud<SiteAnalytics>(`/v1/sites/${encodeURIComponent(site.name)}/analytics?days=${days}`)
}
