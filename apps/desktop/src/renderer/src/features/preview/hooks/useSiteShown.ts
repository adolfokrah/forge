import { useProject } from '@renderer/queries/projects'
import { useProjects } from '@renderer/stores/projects'
import { useProjectTabsStore } from '@renderer/stores/project-tabs'
import { useUi } from '@renderer/stores/ui'
import { siteAvailable } from '@renderer/pages/lib/project-tabs'

/**
 * Whether the Preview has the site to show (the project has one and its tab isn't closed),
 * whether this is a video project, and opening Motion instead.
 */
export function useSiteShown(projectId: string): {
  siteShown: boolean
  isVideoProject: boolean
  openMotion: () => void
} {
  const project = useProject(projectId)
  const state = useProjects((s) => s.preview[projectId]?.state)
  const closed = useProjectTabsStore((s) => s.byProject[projectId]?.siteClosed ?? false)
  const showTab = useUi((s) => s.showTab)
  return {
    siteShown: siteAvailable(project?.kind, state) && !closed,
    isVideoProject: project?.kind === 'motion',
    openMotion: () => showTab('motion')
  }
}
