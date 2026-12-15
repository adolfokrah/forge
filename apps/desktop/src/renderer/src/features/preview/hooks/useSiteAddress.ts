import { addressHint, addressParts } from '../lib/preview-text'
import { label } from '../lib/pages'
import { usePagePickerMenu } from './usePagePickerMenu'
import { usePreviewPage } from './usePreviewPage'

/**
 * The site tab's address field: the host and the open page (or a mode's hint while
 * selecting or drawing), and its page switcher menu.
 */
export function useSiteAddress({
  projectId,
  url,
  active,
  picking,
  drawing,
  note
}: {
  projectId: string
  url: string | null
  active: boolean
  picking: boolean
  drawing: boolean
  note: string | null
}): {
  host: string
  path: string
  hint: string | null
  pages: { path: string; label: string; current: boolean }[]
  menu: ReturnType<typeof usePagePickerMenu>
  /** Enter in the menu's field: a path no listed page matches goes straight there. */
  goTyped: () => void
} {
  const { path, pages } = usePreviewPage(projectId, active)
  const menu = usePagePickerMenu(projectId, pages)
  const parts = addressParts(url, path)
  return {
    host: parts.host,
    path: parts.path,
    hint: addressHint(picking, drawing, note),
    pages: pages.map((p) => ({ path: p, label: label(p), current: p === path })),
    menu,
    goTyped: () => {
      const typed = menu.typed.trim()
      if (typed && !pages.some((p) => p.includes(typed))) menu.go(typed)
    }
  }
}
