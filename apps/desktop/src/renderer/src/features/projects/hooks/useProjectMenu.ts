import { useEffect, useRef, useState } from 'react'
import { revealProject, useCanTrash } from '@renderer/queries/projects'

/** Which confirmation the project menu is asking, if any. */
export type Confirm = null | 'remove' | 'trash'

/** The project actions menu: open and where, the confirmation it asks, and picking a row. */
export function useProjectMenu(projectId: string): {
  open: boolean
  anchor: { top: number; left: number } | null
  confirm: Confirm
  setConfirm: (c: Confirm) => void
  canTrash: boolean
  ref: React.RefObject<HTMLDivElement | null>
  menuRef: React.RefObject<HTMLDivElement | null>
  toggle: (e: React.MouseEvent) => void
  pick: (fn: () => void) => (e: React.MouseEvent) => void
  reveal: () => void
} {
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<{ top: number; left: number } | null>(null)
  const [confirm, setConfirm] = useState<Confirm>(null)
  const ref = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // Whether the folder can go to the Trash (Forge made it), asked when the menu opens.
  const canTrash = useCanTrash(projectId, open)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent): void => {
      const t = e.target as Node
      if (!ref.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open, projectId])

  const toggle = (e: React.MouseEvent): void => {
    e.stopPropagation()
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setAnchor({ top: r.bottom + 4, left: Math.min(r.left, window.innerWidth - 240) })
    setOpen((o) => !o)
  }
  const pick = (fn: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation()
    setOpen(false)
    fn()
  }
  const reveal = (): void => revealProject(projectId)
  return { open, anchor, confirm, setConfirm, canTrash, ref, menuRef, toggle, pick, reveal }
}
