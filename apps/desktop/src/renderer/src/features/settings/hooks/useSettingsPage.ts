import { useState } from 'react'
import type { Project } from '@shared/models'
import { useUi } from '@renderer/stores/ui'
import { useIsAdmin } from '@renderer/queries/admin'
import { useCurrentProject } from '@renderer/queries/projects'
import { currentSection, navGroups, searchGroups, type NavGroup } from '../lib/settings-nav'

/**
 * The Settings screen's navigation: its groups, the page shown (one per section), and the
 * search's matches while something is typed.
 */
export function useSettingsPage(
  query: string,
  clearSearch: () => void
): {
  groups: NavGroup[]
  current: string
  results: NavGroup[] | null
  project: Project | null
  go: (id: string) => void
} {
  const { settingsSection, beforeSettings } = useUi()
  const open = useCurrentProject()
  const admin = useIsAdmin()
  // The page picked in the nav, and which "open Settings at…" request was current then: a
  // newer request (e.g. "Manage skills" in the chat, or Billing from Publish) wins over it.
  const [picked, setPicked] = useState<{ id: string; request: number | null } | null>(null)
  const request = settingsSection?.n ?? null

  // The open project's own settings show when Settings was opened from it.
  const project = beforeSettings === 'project' && open ? open : null
  const groups = navGroups(project, admin)
  const wanted =
    picked && picked.request === request ? picked.id : (settingsSection?.id ?? picked?.id ?? null)
  const current = currentSection(groups, wanted)
  const results = query.trim() ? searchGroups(groups, query) : null

  const go = (id: string): void => {
    setPicked({ id, request })
    clearSearch()
  }

  return { groups, current, results, project, go }
}
