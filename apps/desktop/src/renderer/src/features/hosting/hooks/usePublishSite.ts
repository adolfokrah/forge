import { useState } from 'react'
import type { HostingStatus, SiteDomain } from '@shared/models'
import {
  publishSite,
  useDomainChange,
  useHostingPlan,
  useSiteDomains,
  type HostingError
} from '@renderer/queries/hosting'
import type { Check } from '../types'
import { cleanDomain, isDomain, nameFromDomain } from '../lib/own-domain'
import { useNameCheck } from './useNameCheck'
import { useProjects } from '@renderer/stores/projects'

/** Where a new site goes: its free address only, or straight onto the person's own domain. */
export type AddressMode = 'free' | 'domain'

/** Publishing a site: its name, the check, the price, the build's progress and what went wrong. */
export function usePublishSite(
  projectId: string,
  status: HostingStatus,
  onDone: () => void
): {
  updating: boolean
  name: string
  setName: (name: string) => void
  mode: AddressMode
  setMode: (mode: AddressMode) => void
  /** The person's own domain to publish onto (domain mode, new sites). */
  domain: string
  setDomain: (domain: string) => void
  domainOk: boolean
  isPro: boolean
  /** The domain just connected after publishing, with the records to add. */
  connected: SiteDomain | null
  setConnected: (d: SiteDomain) => void
  domainError: string | null
  step: string | null
  error: string | null
  needsPro: boolean
  capped: boolean
  url: string | null
  /** The site is live but answers with an error. */
  problem: string | null
  domains: SiteDomain[]
  check: Check
  extraSite: { nth: number; price: number } | null
  go: () => Promise<void>
  /** The build's output so far (it goes to the project's logs), for the AI. */
  logs: () => string
} {
  const updating = !!status.site
  const [name, setName] = useState(status.site?.name ?? status.suggested)
  // Kept in the store, so the Publish button stays busy even if this dialog closes.
  const step = useProjects((s) => s.publishing[projectId] ?? null)
  const setStep = (next: string | null): void =>
    useProjects.getState().setPublishing(projectId, next)
  const [error, setError] = useState<string | null>(null)
  // The site needs Pro: offer the upgrade, then publishing again.
  const [needsPro, setNeedsPro] = useState(false)
  // Paused by the spending limit: the way back is raising it.
  const [capped, setCapped] = useState(false)
  const [url, setUrl] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [mode, setMode] = useState<AddressMode>('free')
  const [domain, setDomainText] = useState('')
  const [connected, setConnected] = useState<SiteDomain | null>(null)
  const [domainError, setDomainError] = useState<string | null>(null)
  const connect = useDomainChange(projectId)
  // Typing a domain also picks the free address, which forwards to it once it's live.
  const setDomain = (d: string): void => {
    setDomainText(d)
    if (isDomain(d)) setName(nameFromDomain(d))
  }
  const domainOk = mode === 'free' || isDomain(domain)
  const domains = useSiteDomains(projectId, updating)
  // A new site beyond Pro's included ones costs extra each month: say so before publishing.
  const plan = useHostingPlan(!updating)

  const { check, nameQ } = useNameCheck(name, updating)
  const isPro = plan?.plan === 'pro'

  const extraSite =
    !updating && !nameQ.data?.mine && plan?.plan === 'pro' && plan.sites
      ? plan.sites.used >= plan.sites.included
        ? { nth: plan.sites.used + 1, price: plan.sites.extraPrice }
        : null
      : null

  const go = async (): Promise<void> => {
    setError(null)
    setProblem(null)
    setNeedsPro(false)
    setCapped(false)
    setStep('Starting…')
    const res = await publishSite(projectId, name)
    setStep(null)
    if (!res.success) {
      setNeedsPro(res.error.code === 'upgrade')
      setCapped(res.error.code === 'cap')
      return setError(res.error.message)
    }
    setUrl(res.data.url)
    setProblem(res.data.problem ?? null)
    onDone()
    if (mode === 'domain' && !updating) {
      // The site is live; now its own domain. Failing here leaves the site up and says why.
      setDomainError(null)
      try {
        setConnected(
          (await connect.mutateAsync({ hostname: cleanDomain(domain), add: true })) as SiteDomain
        )
      } catch (e) {
        setNeedsPro((e as HostingError).code === 'upgrade')
        setDomainError((e as Error).message)
      }
    }
  }

  return {
    updating,
    name,
    setName,
    mode,
    setMode,
    domain,
    setDomain,
    domainOk,
    isPro,
    connected,
    setConnected,
    domainError,
    step,
    error,
    needsPro,
    capped,
    url,
    problem,
    domains,
    check,
    extraSite,
    go,
    logs: () => (useProjects.getState().logs[projectId] ?? []).join('\n')
  }
}
