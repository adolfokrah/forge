import { useEffect, useRef, useState } from 'react'
import type { Project } from '@shared/models'
import { useUi } from '@renderer/stores/ui'
import { useIsAdmin } from '@renderer/queries/admin'
import { useCurrentProject } from '@renderer/queries/projects'
import { matchSections } from '@renderer/lib/settings-search'
import { PROJECT_SECTIONS } from '../sections'
import {
  ADMIN_SECTION,
  BILLING_SECTIONS,
  PAGE_IDS,
  SECTIONS,
  type Section
} from '../lib/settings-sections'

/** The Settings screen's navigation: the search, the current page and what it shows. */
export function useSettingsPage(): {
  query: string
  setQuery: (query: string) => void
  main: React.RefObject<HTMLDivElement | null>
  admin: boolean
  inProject: Project | null
  current: string
  searching: boolean
  projectShown: Section[]
  forgeShown: Section[]
  adminShown: Section[]
  billingShown: Section[]
  go: (id: string, smooth?: boolean) => void
} {
  const { settingsSection, beforeSettings } = useUi()
  const project = useCurrentProject()
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const main = useRef<HTMLDivElement>(null)

  const admin = useIsAdmin()
  const inProject = beforeSettings === 'project' && project ? project : null
  // Three pages: Website (the open project's own settings), Forge, and Billing, where
  // Plan, Usage and Invoices are a page each. Opening from a project lands on Website.
  // Admin, for Forge's admins, is a page of its own like the Billing pages.
  const pages = [...BILLING_SECTIONS, ...(admin ? [ADMIN_SECTION] : [])]
  const all = [...(inProject ? PROJECT_SECTIONS : []), ...SECTIONS, ...pages]
  const current = picked && all.some((s) => s.id === picked) ? picked : all[0].id
  const isProject = PROJECT_SECTIONS.some((s) => s.id === current)
  const billingPage = BILLING_SECTIONS.find((s) => s.id === current)
  const adminPage = admin && current === ADMIN_SECTION.id
  // Searching shows matches from every page, grouped by page.
  const searching = query.trim().length > 0
  const projectShown = inProject
    ? searching
      ? matchSections(PROJECT_SECTIONS, query)
      : isProject
        ? PROJECT_SECTIONS
        : []
    : []
  const forgeShown = searching
    ? matchSections(SECTIONS, query)
    : !isProject && !billingPage && !adminPage
      ? SECTIONS
      : []
  const adminShown = adminPage && !searching ? [ADMIN_SECTION] : []
  const billingShown = searching
    ? matchSections(BILLING_SECTIONS, query)
    : billingPage
      ? [billingPage]
      : []

  const go = (id: string, smooth = true): void => {
    setPicked(id)
    setQuery('')
    // Drawn first (it may be another page), then scrolled to.
    setTimeout(() => {
      if (PAGE_IDS.has(id)) main.current?.scrollTo({ top: 0 })
      else
        main.current
          ?.querySelector(`[data-section="${id}"]`)
          ?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
    }, 0)
  }

  // Opened at one section (e.g. "Manage skills" in the chat, or Billing from Publish).
  useEffect(() => {
    if (!settingsSection) return
    const t = setTimeout(() => go(settingsSection.id, false), 150)
    return () => clearTimeout(t)
  }, [settingsSection])

  return {
    query,
    setQuery,
    main,
    admin,
    inProject,
    current,
    searching,
    projectShown,
    forgeShown,
    adminShown,
    billingShown,
    go
  }
}
