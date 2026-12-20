import { matchSections } from '@renderer/lib/settings-search'
import {
  ADMIN_SECTION,
  BILLING_SECTIONS,
  PROJECT_SECTIONS,
  SECTIONS,
  type Section
} from './settings-sections'

/** A group in the Settings nav: Forge, the open project, or Billing. */
export interface NavGroup {
  id: 'forge' | 'project' | 'billing'
  label: string
  sections: Section[]
}

/**
 * The nav's groups, in the design's order: Forge (with Admin for Forge's admins), the open
 * project's own settings under its name, then Billing.
 */
export function navGroups(project: { name: string } | null, admin: boolean): NavGroup[] {
  const groups: NavGroup[] = [
    { id: 'forge', label: 'Forge', sections: admin ? [...SECTIONS, ADMIN_SECTION] : SECTIONS }
  ]
  if (project) groups.push({ id: 'project', label: project.name, sections: PROJECT_SECTIONS })
  groups.push({ id: 'billing', label: 'Billing', sections: BILLING_SECTIONS })
  return groups
}

/**
 * The page Settings is asked to show: the one picked in the nav, unless a newer "open Settings
 * at…" request (e.g. Billing from Publish) came after it. Null: none asked for.
 */
export function wantedSection(
  picked: { id: string; request: number | null } | null,
  section: { n: number; id: string } | null
): string | null {
  const request = section?.n ?? null
  return picked && picked.request === request ? picked.id : (section?.id ?? picked?.id ?? null)
}

/**
 * The page to show: the one picked, while it's still in the nav; otherwise the project's
 * first page when Settings was opened from a project, else Forge's first.
 */
export function currentSection(groups: NavGroup[], picked: string | null): string {
  const all = groups.flatMap((g) => g.sections)
  if (picked && all.some((s) => s.id === picked)) return picked
  const project = groups.find((g) => g.id === 'project')
  return (project ?? groups[0]).sections[0].id
}

/** The search's matches on every page, grouped like the nav; groups with none are left out. */
export function searchGroups(groups: NavGroup[], query: string): NavGroup[] {
  return groups
    .map((g) => ({ ...g, sections: matchSections(g.sections, query) }))
    .filter((g) => g.sections.length > 0)
}
