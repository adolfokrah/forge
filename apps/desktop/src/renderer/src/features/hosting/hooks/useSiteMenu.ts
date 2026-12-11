import { useEffect, useRef, useState, type RefObject } from 'react'
import { refreshHosting, unpublishSite } from '@renderer/queries/hosting'
import type { MenuPosition } from '../types'

/** The live site's menu: where it opens, closing on a click outside, and unpublishing. */
export function useSiteMenu(projectId: string): {
  menu: MenuPosition | null
  setMenu: (menu: MenuPosition | null) => void
  busy: boolean
  confirmOff: boolean
  menuRef: RefObject<HTMLDivElement | null>
  load: () => void
  openMenu: (e: React.MouseEvent) => void
  unpublish: () => Promise<void>
} {
  const [menu, setMenu] = useState<{ top: number; right: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmOff, setConfirmOff] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Published, unpublished: every view of this site looks again (the Analytics tab too).
  // Each AI change saves a version, which also refreshes it (lib/query-events.ts).
  const load = (): void => void refreshHosting(projectId)

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent): void => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setMenu(null)
        setConfirmOff(false)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menu])

  const openMenu = (e: React.MouseEvent): void => {
    const r = (e.currentTarget.parentElement ?? e.currentTarget).getBoundingClientRect()
    setMenu({ top: r.bottom + 4, right: Math.max(8, window.innerWidth - r.right) })
  }

  const unpublish = async (): Promise<void> => {
    // Asks once: the site goes offline and its address is freed.
    if (!confirmOff) return setConfirmOff(true)
    setBusy(true)
    const r = await unpublishSite(projectId)
    setBusy(false)
    setMenu(null)
    setConfirmOff(false)
    if (r.success) load()
  }

  return { menu, setMenu, busy, confirmOff, menuRef, load, openMenu, unpublish }
}
