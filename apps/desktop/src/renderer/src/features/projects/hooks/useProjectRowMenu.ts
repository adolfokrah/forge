import { useState } from 'react'
import { revealProject, useCanTrash } from '@renderer/queries/projects'

/** A sidebar project's ⋯ menu: open or not, the confirmation it asks, and Show in Finder. */
export function useProjectRowMenu(projectId: string): {
  open: boolean
  setOpen: (open: boolean) => void
  canTrash: boolean
  confirm: 'remove' | 'trash' | null
  setConfirm: (c: 'remove' | 'trash' | null) => void
  reveal: () => void
} {
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState<'remove' | 'trash' | null>(null)
  // Whether the folder can go to the Trash (Forge made it), asked when the menu opens.
  const canTrash = useCanTrash(projectId, open)
  return { open, setOpen, canTrash, confirm, setConfirm, reveal: () => revealProject(projectId) }
}
