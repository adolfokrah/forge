import { useState } from 'react'
import { refreshHosting, unpublishSite } from '@renderer/queries/hosting'

/** The Publish menu: open or closed, and taking the site offline (asks once first). */
export function useSiteMenu(projectId: string): {
  open: boolean
  onOpenChange: (open: boolean) => void
  busy: boolean
  confirmOff: boolean
  load: () => void
  unpublish: () => Promise<void>
} {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirmOff, setConfirmOff] = useState(false)

  // Published, unpublished: every view of this site looks again (the Analytics tab too).
  // Each AI change saves a version, which also refreshes it (lib/query-events.ts).
  const load = (): void => void refreshHosting(projectId)

  const onOpenChange = (next: boolean): void => {
    setOpen(next)
    if (!next) setConfirmOff(false)
  }

  const unpublish = async (): Promise<void> => {
    // Asks once: the site goes offline and its address is freed.
    if (!confirmOff) return setConfirmOff(true)
    setBusy(true)
    const r = await unpublishSite(projectId)
    setBusy(false)
    onOpenChange(false)
    if (r.success) load()
  }

  return { open, onOpenChange, busy, confirmOff, load, unpublish }
}
