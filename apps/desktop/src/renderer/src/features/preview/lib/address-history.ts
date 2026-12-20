// The sites visited in the preview's browser tabs, and the matches shown under the address
// field while typing. Pure: the store keeps the list, the hooks call these.

/** One visited page: its address, last title, and how often and when it was visited. */
export interface HistoryEntry {
  url: string
  title: string
  visits: number
  at: number
}

/** How many pages the history keeps. */
export const HISTORY_LIMIT = 300

/** How many matches the drop-down shows under what was typed. */
export const SUGGESTION_LIMIT = 6

/** An address without its scheme and leading "www.", lower case: what people type to find it. */
export function bareAddress(url: string): string {
  return url
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/^www\./, '')
}

/** Whether a tab's page goes in the history: a real web page, not a blank or internal one. */
export function isRecordable(url: string): boolean {
  return /^https?:\/\//i.test(url)
}

/** The history with this visit added: a known page moves up, counts one more, takes the new title. */
export function withVisit(
  entries: HistoryEntry[],
  url: string,
  title: string,
  now: number
): HistoryEntry[] {
  const known = entries.find((e) => e.url === url)
  const next: HistoryEntry = {
    url,
    title: title && !/^https?:/.test(title) ? title : (known?.title ?? ''),
    visits: (known?.visits ?? 0) + 1,
    at: now
  }
  return [next, ...entries.filter((e) => e.url !== url)].slice(0, HISTORY_LIMIT)
}

/** How well a page matches what was typed: 0 for no match, higher is better. */
function score(entry: HistoryEntry, typed: string): number {
  const address = bareAddress(entry.url)
  if (address.startsWith(typed)) return 4
  if (address.split(/[/?#.]/).some((part) => part.startsWith(typed))) return 3
  if (address.includes(typed)) return 2
  return entry.title.toLowerCase().includes(typed) ? 1 : 0
}

/**
 * The pages to offer for what was typed: best match first, then the most visited, then the
 * most recent. Nothing for an empty field.
 */
export function suggestPages(
  entries: HistoryEntry[],
  typed: string,
  limit: number = SUGGESTION_LIMIT
): HistoryEntry[] {
  const query = bareAddress(typed)
  if (!query) return []
  return entries
    .map((entry) => ({ entry, rank: score(entry, query) }))
    .filter((m) => m.rank > 0 && bareAddress(m.entry.url) !== query)
    .sort((a, b) => b.rank - a.rank || b.entry.visits - a.entry.visits || b.entry.at - a.entry.at)
    .slice(0, limit)
    .map((m) => m.entry)
}
