import type { HostingStatus, PublishedSite, SiteDomain } from '@shared/models'
import { timeAgo } from '@renderer/lib/format'

/** The live site's address without https://. */
export const siteHost = (site: PublishedSite): string => site.url.replace(/^https?:\/\//, '')

/** "Live · published 3h ago" (then "yesterday", then a date). */
export function liveLine(site: PublishedSite): string {
  const hours = (Date.now() - new Date(site.publishedAt).getTime()) / 3600_000
  const when =
    hours < 24
      ? timeAgo(site.publishedAt)
      : hours < 48
        ? 'yesterday'
        : `on ${timeAgo(site.publishedAt)}`
  return `Live · published ${when}`
}

/** The Publish menu's status box: whether the site has the latest changes. */
export function publishStatus(status: HostingStatus): { title: string; detail: string } {
  return status.hasChanges
    ? { title: 'Changes since the last publish', detail: 'Your site doesn’t have them yet.' }
    : { title: 'Your site is up to date', detail: 'It has your latest changes.' }
}

/** The address the site is best known by: its own domain once that's live, else Forge's. */
export function mainHost(site: PublishedSite, domains: SiteDomain[]): string {
  return domains.find((d) => d.state === 'live')?.hostname ?? siteHost(site)
}

/** Where a domain is up to, in a few words. */
const DOMAIN_STATE: Record<SiteDomain['state'], string> = {
  verify: 'add its records',
  dns: 'checking its records',
  certificate: 'setting up https',
  live: 'live',
  failed: 'needs a look'
}

/** The "Your own domain" row's line: the domains and where each is, or the invitation. */
export function ownDomainLine(domains: SiteDomain[]): string {
  if (!domains.length) return 'Use an address like yoursite.com'
  return domains.map((d) => `${d.hostname} · ${DOMAIN_STATE[d.state]}`).join(', ')
}
