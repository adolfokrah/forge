import { useState } from 'react'
import type { HostingPlan, HostingStatus, SiteDomain } from '@shared/models'
import { useHostingPlan, useHostingStatus, useSiteDomains } from '@renderer/queries/hosting'

/** A project's site for the Publish button: its status, domains, plan and which dialog is open. */
export function useSiteState(
  projectId: string,
  isMenuOpen: boolean
): {
  status: HostingStatus | null
  dialog: boolean
  setDialog: (update: boolean | ((d: boolean) => boolean)) => void
  domains: boolean
  setDomains: (open: boolean) => void
  siteDomains: SiteDomain[]
  anchor: HTMLSpanElement | null
  setAnchor: (el: HTMLSpanElement | null) => void
  plan: HostingPlan | null
} {
  const status = useHostingStatus(projectId)
  const [dialog, setDialog] = useState(false)
  const [domains, setDomains] = useState(false)
  const siteDomains = useSiteDomains(projectId, !!status?.site && isMenuOpen)
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null)

  // The plan shows in the site menu; asked for when the menu opens.
  const plan = useHostingPlan(isMenuOpen)

  return { status, dialog, setDialog, domains, setDomains, siteDomains, anchor, setAnchor, plan }
}
