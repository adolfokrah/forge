import type { BoardPage } from './types'

// The board's own pages and page ids. Pure: no files.

export const PAGE_ONE: BoardPage = { id: 'page-1', name: 'Page 1', auto: true }
export const STYLE_PAGE: BoardPage = { id: 'site-style', name: 'Site style' }
export const COMPONENTS_PAGE: BoardPage = { id: 'components', name: 'Components' }
/** Pages Forge keeps for itself: the style frame, and the component sheets. */
export const SYSTEM_PAGES = [STYLE_PAGE.id, COMPONENTS_PAGE.id]
export const isSystemName = (name: string): boolean =>
  [STYLE_PAGE.name, COMPONENTS_PAGE.name].some((n) => n.toLowerCase() === name.trim().toLowerCase())

/** True for the Page 1 Forge makes itself (including older boards without the flag). */
export function isDefaultPageOne(page: BoardPage): boolean {
  return (
    page.id === PAGE_ONE.id &&
    (page.auto === true || (page.auto === undefined && page.name === PAGE_ONE.name))
  )
}

/** The person's first page: where frames without a page go. */
export function homePage(pages: BoardPage[]): string {
  return (pages.find((p) => !SYSTEM_PAGES.includes(p.id)) ?? pages[0])?.id ?? PAGE_ONE.id
}

export function pageId(name: string, pages: BoardPage[]): string {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'page'
  let id = base
  for (let n = 2; pages.some((p) => p.id === id); n++) id = `${base}-${n}`
  return id
}
