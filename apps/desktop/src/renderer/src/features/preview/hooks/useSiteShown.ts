import { useProject } from '@renderer/queries/projects'
import { useProjects } from '@renderer/stores/projects'
import { useProjectTabsStore } from '@renderer/stores/project-tabs'
import { siteAvailable } from '@renderer/pages/lib/project-tabs'

/** Whether the Preview has the site to show: the project has one and its tab isn't closed. */
export function useSiteShown(projectId: string): boolean {
  const project = useProject(projectId)
  const state = useProjects((s) => s.preview[projectId]?.state)
  const closed = useProjectTabsStore((s) => s.byProject[projectId]?.siteClosed ?? false)
  return siteAvailable(project?.kind, state) && !closed
}
