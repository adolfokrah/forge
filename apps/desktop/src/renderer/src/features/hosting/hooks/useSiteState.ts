import { useState } from 'react'
import type { HostingStatus } from '@shared/models'
import { useHostingStatus } from '@renderer/queries/hosting'

/** A project's site for the Publish button: its status and which dialog is open. */
export function useSiteState(projectId: string): {
  status: HostingStatus | null
  dialog: boolean
  setDialog: (update: boolean | ((d: boolean) => boolean)) => void
  domains: boolean
  setDomains: (open: boolean) => void
} {
  const status = useHostingStatus(projectId)
  const [dialog, setDialog] = useState(false)
  const [domains, setDomains] = useState(false)

  return { status, dialog, setDialog, domains, setDomains }
}
