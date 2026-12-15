import type { HostingStatus, PublishedSite } from '@shared/models'
import { timeAgo } from '@renderer/lib/format'

/** The live site's address without https://. */
export const siteHost = (site: PublishedSite): string => site.url.replace(/^https?:\/\//, '')

/** "Live · published 3h ago". */
export function liveLine(site: PublishedSite): string {
  const ago = timeAgo(site.publishedAt)
  return `Live · published ${ago === 'just now' ? ago : /ago$/.test(ago) ? ago : `on ${ago}`}`
}

/** The Publish menu's status box: whether the site has the latest changes. */
export function publishStatus(status: HostingStatus): { title: string; detail: string } {
  return status.hasChanges
    ? { title: 'Changes since the last publish', detail: 'Your site doesn’t have them yet.' }
    : { title: 'Your site is up to date', detail: 'It has your latest changes.' }
}
