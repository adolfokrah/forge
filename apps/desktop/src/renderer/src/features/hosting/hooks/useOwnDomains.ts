import { useState } from 'react'
import type { UseMutationResult } from '@tanstack/react-query'
import type { SiteDomains } from '@shared/models'
import {
  useDomainChange,
  useDomainCheck,
  useDomainsInfo,
  useHostingStatus,
  type HostingError
} from '@renderer/queries/hosting'
import { useUi } from '@renderer/stores/ui'
import { domainUnits } from '@shared/domain-pairs'
import { needsRecords } from '../lib/domain-steps'

/** The site's own domains (Pro): connecting, checking and removing them, and its per-site limit. */
export function useOwnDomains(
  projectId: string,
  onClose: () => void
): {
  info: SiteDomains | null
  host: string
  setHost: (host: string) => void
  busy: boolean
  error: string | null
  needsPro: boolean
  removing: string | null
  check: UseMutationResult<unknown, HostingError, string>
  checkNow: (hostname: string) => void
  add: () => Promise<void>
  remove: (hostname: string) => Promise<void>
  upgrade: () => void
  isPro: boolean
  /** Domains this site uses (a bare domain and its www count once). */
  used: number
  /** Pro's custom domains are per site: this site has used them all. */
  siteFull: boolean
  canAdd: boolean
  /** The domains still waiting on their records (a pair's two halves): the footer's Check now checks them. */
  waiting: string[]
  checking: boolean
  openDomain: (hostname: string) => void
  /** The site's name on Forge (forge-website), for the dialog's line. */
  siteName: string | null
} {
  // Until every domain is live, it checks again every 30 seconds (queries/hosting.ts).
  const infoQ = useDomainsInfo(projectId)
  const siteName = useHostingStatus(projectId)?.site?.name
  const info: SiteDomains | null = infoQ.data ?? null
  const [host, setHost] = useState('')
  const [busy, setBusy] = useState(false)
  const [actionError, setError] = useState<string | null>(null)
  const error = actionError ?? infoQ.error?.message ?? null
  const [needsPro, setNeedsPro] = useState(false)
  const [removing, setRemoving] = useState<string | null>(null)

  const change = useDomainChange(projectId)
  const check = useDomainCheck(projectId)

  const checkNow = (hostname: string): void => {
    setError(null)
    check.mutate(hostname, { onError: (e) => setError(e.message) })
  }

  const add = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    setNeedsPro(false)
    try {
      await change.mutateAsync({ hostname: host, add: true })
      setHost('')
    } catch (e) {
      setNeedsPro((e as HostingError).code === 'upgrade')
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const remove = async (hostname: string): Promise<void> => {
    if (removing !== hostname) return setRemoving(hostname)
    setBusy(true)
    await change.mutateAsync({ hostname, add: false }).catch((e: Error) => setError(e.message))
    setBusy(false)
    setRemoving(null)
  }

  const upgrade = (): void => {
    onClose()
    useUi.getState().openBilling('plan', 'Your own domain is part of Forge Pro.')
  }

  const isPro = info?.plan === 'pro'
  // Pro's custom domains are per site (info.max of them); bakery.com and www count once.
  const used = info ? domainUnits(info.domains) : 0
  const siteFull = !!info && used >= info.max
  const canAdd = !!info && info.ready && isPro && !siteFull

  return {
    info,
    host,
    setHost,
    busy,
    error,
    needsPro,
    removing,
    check,
    checkNow,
    add,
    remove,
    upgrade,
    isPro,
    used,
    siteFull,
    canAdd,
    waiting:
      info?.domains.filter((d) => needsRecords(d) && d.state !== 'failed').map((d) => d.hostname) ??
      [],
    checking: check.isPending,
    siteName: siteName ?? null,
    // The dialog closes first: the site may open in Forge's browser, behind it.
    openDomain: (hostname) => {
      onClose()
      window.open(`https://${hostname}`)
    }
  }
}
