import { useUi } from '@renderer/stores/ui'
import { useGitHub } from '@renderer/stores/github'
import { openInvoice, openSite } from '@renderer/queries/hosting'

/** Hosting's ways out: the live site, Settings > Billing, an invoice, and GitHub sign-in. */
export function useHostingActions(): {
  openSite: typeof openSite
  openInvoice: typeof openInvoice
  openBilling: ReturnType<typeof useUi.getState>['openBilling']
  startSignIn: () => Promise<void>
} {
  const startSignIn = useGitHub((s) => s.startSignIn)
  return {
    openSite,
    openInvoice,
    openBilling: (tab, reason) => useUi.getState().openBilling(tab, reason),
    startSignIn
  }
}
