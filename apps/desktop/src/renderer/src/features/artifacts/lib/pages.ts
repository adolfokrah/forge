import type { PageItem } from '../types'
import { SYSTEM_PAGES } from './constants'

/** One of Forge's own pages (Site style, Components): fixed name and icon, never moved. */
export const isForgePage = (id: string): boolean => SYSTEM_PAGES.includes(id)

/** The page picker's two lists, narrowed by what was typed in "Find a page". */
export function pageGroups(
  pages: PageItem[],
  query: string
): { yours: PageItem[]; forge: PageItem[] } {
  const q = query.trim().toLowerCase()
  const hit = (p: PageItem): boolean =>
    !q || p.name.toLowerCase().includes(q) || (p.route ?? '').toLowerCase().includes(q)
  const shown = pages.filter(hit)
  return {
    yours: shown.filter((p) => !isForgePage(p.id)),
    forge: shown.filter((p) => isForgePage(p.id))
  }
}

/** The page order after `from` is dropped on `to`: it takes `to`'s place. */
export function dropPage(ids: string[], from: string, to: string): string[] | null {
  if (from === to || !ids.includes(from) || !ids.includes(to)) return null
  const rest = ids.filter((id) => id !== from)
  rest.splice(rest.indexOf(to), 0, from)
  return rest
}

/**
 * The page order after moving `id` one place up (-1) or down (1) among the person's own
 * pages; Forge's pages keep their places. Null when it can't go further.
 */
export function shiftPage(ids: string[], id: string, by: -1 | 1): string[] | null {
  const own = ids.filter((x) => !isForgePage(x))
  const i = own.indexOf(id)
  const j = i + by
  if (i < 0 || j < 0 || j >= own.length) return null
  const moved = [...own]
  ;[moved[i], moved[j]] = [moved[j], moved[i]]
  let k = 0
  return ids.map((x) => (isForgePage(x) ? x : moved[k++]))
}
