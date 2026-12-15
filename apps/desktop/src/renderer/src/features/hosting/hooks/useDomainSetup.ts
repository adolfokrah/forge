import type { SiteDomain } from '@shared/models'
import { useDomainCheck } from '@renderer/queries/hosting'

/** Right after publishing onto a domain: checking its records, and opening it once live. */
export function useDomainSetup(
  projectId: string,
  onChecked: (d: SiteDomain) => void
): {
  checking: boolean
  error: string | null
  checkNow: (hostname: string) => void
  openDomain: (hostname: string) => void
} {
  const check = useDomainCheck(projectId)
  return {
    checking: check.isPending,
    error: check.error?.message ?? null,
    checkNow: (hostname) =>
      check.mutate(hostname, { onSuccess: (next) => onChecked(next as SiteDomain) }),
    openDomain: (hostname) => void window.open(`https://${hostname}`)
  }
}
