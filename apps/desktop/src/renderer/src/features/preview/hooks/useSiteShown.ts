import { useProject } from '@renderer/queries/projects'
import { useProjects } from '@renderer/stores/projects'
import { useProjectTabsStore } from '@renderer/stores/project-tabs'
import { useUi } from '@renderer/stores/ui'
import { siteAvailable } from '@renderer/pages/lib/project-tabs'

/**
 * Whether the Preview has the site to show (the project has one and its tab isn't closed),
 * what kind of project it is, and the tab to open instead when it has none (Motion for a
 * video project, Design for a design project).
 */
export function useSiteShown(projectId: string): {
  siteShown: boolean
  isVideoProject: boolean
  /** A phone app: the Preview shows the code to open it on a phone, not a browser. */
  isPhoneApp: boolean
  /** The tab to offer when there's no site: its name and opening it. */
  instead: { label: string; tab: 'motion' | 'artifacts' } | null
  openInstead: () => void
} {
  const project = useProject(projectId)
  const state = useProjects((s) => s.preview[projectId]?.state)
  const closed = useProjectTabsStore((s) => s.byProject[projectId]?.siteClosed ?? false)
  const showTab = useUi((s) => s.showTab)
  return {
    siteShown: siteAvailable(project?.kind, state) && !closed,
    isVideoProject: project?.kind === 'motion',
    isPhoneApp: project?.kind === 'mobile',
    instead:
      project?.kind === 'motion'
        ? { label: 'Open Motion', tab: 'motion' }
        : project?.kind === 'design'
          ? { label: 'Open Design', tab: 'artifacts' }
          : null,
    openInstead: () => showTab(project?.kind === 'design' ? 'artifacts' : 'motion')
  }
}
