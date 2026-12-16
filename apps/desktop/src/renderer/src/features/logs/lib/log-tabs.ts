import { splitPhoneLogs } from '@shared/phone-logs'

/** The Logs panel's tabs: one per stream of lines, what the phone logs, and the live site. */
export type LogTab =
  | { id: string; kind: 'plain'; lines: string[] }
  | { id: typeof PHONE_TAB; kind: 'phone'; lines: string[] }
  | { id: typeof SITE_TAB; kind: 'site' }

export const PHONE_TAB = 'On the phone'
export const SITE_TAB = 'Live site'

const NO_LINES: string[] = []

/**
 * The tabs for a project's log streams (the website's server first, then the others in the
 * order they started), what the app on the phone logs (split out of them, for a project
 * with a mobile app), and the live site's log once published.
 */
export function logTabs(
  streams: Record<string, string[]>,
  { phone, published, first }: { phone: boolean; published: boolean; first: string }
): LogTab[] {
  const names = Object.keys(streams)
  const ordered = [first, ...names.filter((n) => n !== first)]
  const phoneLines: string[] = []
  const tabs: LogTab[] = ordered.map((id) => {
    const lines = streams[id] ?? NO_LINES
    if (!phone) return { id, kind: 'plain', lines }
    const split = splitPhoneLogs(lines)
    phoneLines.push(...split.phone)
    return { id, kind: 'plain', lines: split.server }
  })
  if (phone) tabs.push({ id: PHONE_TAB, kind: 'phone', lines: phoneLines })
  if (published) tabs.push({ id: SITE_TAB, kind: 'site' })
  return tabs
}
