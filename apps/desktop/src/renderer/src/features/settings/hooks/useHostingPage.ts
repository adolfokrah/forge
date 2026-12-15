import { useState } from 'react'
import type { Project, PublishedSite, SiteDomain } from '@shared/models'
import {
  openSite,
  useDomainsOf,
  useHostingPlan,
  useHostingStatuses
} from '@renderer/queries/hosting'
import { useProjectList } from '@renderer/queries/projects'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'

/** A project with its live site, when it has one. */
export interface SiteEntry {
  project: Project
  site: PublishedSite | null
}

/**
 * Hosting & domains: every project's site (published or not), every own domain of the
 * published ones (Pro), and the domain dialog for one site.
 */
export function useHostingPage(): {
  sites: SiteEntry[]
  published: SiteEntry[]
  domains: { domain: SiteDomain; entry: SiteEntry }[]
  pro: boolean
  openSite: (projectId: string) => void
  openProject: (projectId: string) => void
  dialog: { projectId: string; anchor: HTMLElement } | null
  openDomains: (projectId: string, anchor: HTMLElement) => void
  closeDomains: () => void
} {
  const { projects } = useProjectList()
  const pro = useHostingPlan()?.plan === 'pro'
  const statuses = useHostingStatuses(projects.map((p) => p.id))
  const sites = projects.map((project, i) => ({ project, site: statuses[i]?.site ?? null }))
  const published = sites.filter((s) => s.site)
  // Own domains are a Pro feature; Free sites have none to load.
  const lists = useDomainsOf(pro ? published.map((s) => s.project.id) : [])
  const domains = published.flatMap((entry, i) =>
    (lists[i] ?? []).map((domain) => ({ domain, entry }))
  )
  const open = useProjects((s) => s.open)
  const go = useUi((s) => s.go)
  const [dialog, setDialog] = useState<{ projectId: string; anchor: HTMLElement } | null>(null)

  return {
    sites,
    published,
    domains,
    pro,
    openSite: (projectId) => void openSite(projectId),
    openProject: (projectId) => {
      open(projectId)
      go('project')
    },
    dialog,
    openDomains: (projectId, anchor) => setDialog({ projectId, anchor }),
    closeDomains: () => setDialog(null)
  }
}
