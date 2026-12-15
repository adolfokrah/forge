import { useState } from 'react'
import type { HostingStatus, SiteDomain } from '@shared/models'
import { useDomainsInfo, useHostingStatus } from '@renderer/queries/hosting'

/** A project's site for the Publish button: its status, its own domains and which dialog is open. */
export function useSiteState(projectId: string): {
  status: HostingStatus | null
  /** The site's own domains (once it's live), for the menu. */
  ownDomains: SiteDomain[]
  dialog: boolean
  setDialog: (update: boolean | ((d: boolean) => boolean)) => void
  domains: boolean
  setDomains: (open: boolean) => void
} {
  const status = useHostingStatus(projectId)
  const ownDomains = useDomainsInfo(projectId, !!status?.site).data?.domains ?? NO_DOMAINS
  const [dialog, setDialog] = useState(false)
  const [domains, setDomains] = useState(false)

  return { status, ownDomains, dialog, setDialog, domains, setDomains }
}

const NO_DOMAINS: SiteDomain[] = []
