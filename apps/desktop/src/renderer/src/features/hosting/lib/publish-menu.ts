import type { HostingStatus, PublishedSite } from '@shared/models'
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
