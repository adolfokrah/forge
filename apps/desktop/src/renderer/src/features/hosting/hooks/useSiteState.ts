import { useState } from 'react'
import type { HostingStatus } from '@shared/models'
import { useHostingStatus } from '@renderer/queries/hosting'

/** A project's site for the Publish button: its status, which dialog is open, and the button. */
export function useSiteState(projectId: string): {
  status: HostingStatus | null
  dialog: boolean
  setDialog: (update: boolean | ((d: boolean) => boolean)) => void
  domains: boolean
  setDomains: (open: boolean) => void
  anchor: HTMLElement | null
  setAnchor: (el: HTMLElement | null) => void
} {
  const status = useHostingStatus(projectId)
  const [dialog, setDialog] = useState(false)
  const [domains, setDomains] = useState(false)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  return { status, dialog, setDialog, domains, setDomains, anchor, setAnchor }
}
