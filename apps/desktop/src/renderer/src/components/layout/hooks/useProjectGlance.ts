import type { GitHubSync, HostingStatus } from '@shared/models'
import { useGitHubStatus } from '@renderer/queries/github'
import { useHostingStatus } from '@renderer/queries/hosting'

/** The open project at a glance: GitHub and the live site. */
export function useProjectGlance(projectId: string): {
  gh: GitHubSync | undefined
  site: HostingStatus['site'] | undefined
} {
  const { status: gh } = useGitHubStatus(projectId)
  const site = useHostingStatus(projectId)?.site
  return { gh, site }
}
