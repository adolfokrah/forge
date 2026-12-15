import { useState } from 'react'
import { dropPage, isForgePage, pageGroups, shiftPage } from '../lib/pages'
import type { PageItem } from '../types'
import type { usePageActions } from './usePageActions'

/**
 * The page picker at the board's top-left: open or not, what was typed in "Find a page",
 * and each page's actions (rename, site address, icon, reorder, delete). It opens by itself
 * when frames are dragged over it, so they can be dropped on a page.
 */
export function usePagePicker({
  pages,
  page,
  showPage,
  pageActions,
  movingFrames
}: {
  pages: PageItem[]
  page: string
  showPage: (id: string) => void
  pageActions: ReturnType<typeof usePageActions>
  /** Frames are being dragged on the board. */
  movingFrames: boolean
}): {
  open: boolean
  setOpen: (open: boolean) => void
  openWhileDragging: () => void
  query: string
  setQuery: (q: string) => void
  /** The row the keyboard is on (cmdk's value). */
  active: string
  setActive: (id: string) => void
  groups: { yours: PageItem[]; forge: PageItem[] }
  choose: (id: string) => void
  addPage: () => void
  renaming: string | null
  startRename: (id: string) => void
  rename: (id: string, name: string) => void
  routing: string | null
  setRouting: (id: string | null) => void
  route: (id: string, route: string) => void
  setIcon: (id: string, icon: string) => void
  menu: string | null
  setMenu: (id: string | null) => void
  dragId: string | null
  setDragId: (id: string | null) => void
  dropOn: (to: string) => void
  canShift: (id: string, by: -1 | 1) => boolean
  shift: (id: string, by: -1 | 1) => void
  canDelete: (id: string) => boolean
  remove: (id: string) => void
} {
  const { pageOp, renaming, setRenaming } = pageActions
  const [open, setOpenState] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(page)
  const [routing, setRouting] = useState<string | null>(null)
  const [menu, setMenu] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const ids = pages.map((p) => p.id)
  const others = pages.filter((p) => !isForgePage(p.id)).length
  const setOpen = (next: boolean): void => {
    setOpenState(next)
    if (next) setActive(page)
    else {
      setQuery('')
      setMenu(null)
    }
  }
  return {
    open,
    setOpen,
    openWhileDragging: () => movingFrames && setOpen(true),
    query,
    setQuery,
    active,
    setActive,
    groups: pageGroups(pages, query),
    choose: (id) => {
      showPage(id)
      setOpen(false)
    },
    addPage: () => void pageActions.addPage(),
    renaming,
    startRename: (id) => !isForgePage(id) && setRenaming(id),
    rename: (id, name) => {
      setRenaming(null)
      if (name.trim()) void pageOp({ op: 'rename', id, name })
    },
    routing,
    setRouting,
    route: (id, to) => {
      setRouting(null)
      void pageOp({ op: 'route', id, route: to })
    },
    setIcon: (id, icon) => void pageOp({ op: 'icon', id, icon: icon === 'file' ? '' : icon }),
    menu,
    setMenu,
    dragId,
    setDragId,
    dropOn: (to) => {
      const order = dragId ? dropPage(ids, dragId, to) : null
      setDragId(null)
      if (order) void pageOp({ op: 'order', ids: order })
    },
    canShift: (id, by) => shiftPage(ids, id, by) !== null,
    shift: (id, by) => {
      const order = shiftPage(ids, id, by)
      if (order) void pageOp({ op: 'order', ids: order })
    },
    canDelete: (id) => isForgePage(id) || others > 1,
    // A page with frames asks in a dialog first (askRemovePage).
    remove: (id) => pageActions.askRemovePage(id)
  }
}
