import { useState } from 'react'
import type { HostingStatus, SiteDomain } from '@shared/models'
import { publishSite, useHostingPlan, useSiteDomains } from '@renderer/queries/hosting'
import type { Check } from '../types'
import { useNameCheck } from './useNameCheck'
import { useProjects } from '@renderer/stores/projects'

/** Publishing a site: its name, the check, the price, the build's progress and what went wrong. */
export function usePublishSite(
  projectId: string,
  status: HostingStatus,
  onDone: () => void
): {
  updating: boolean
  name: string
  setName: (name: string) => void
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
  const domains = useSiteDomains(projectId, updating)
  // A new site beyond Pro's included ones costs extra each month: say so before publishing.
  const plan = useHostingPlan(!updating)

  const { check, nameQ } = useNameCheck(name, updating)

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
  }

  return {
    updating,
    name,
    setName,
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
