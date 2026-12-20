import { useProject } from '@renderer/queries/projects'
import type { Tab } from '../lib/project-tabs'

/** The tab a project opens on: Motion for a video project, else Design (first in the row). */
export function useOpensOn(projectId: string): Tab {
  const kind = useProject(projectId)?.kind
  return kind === 'motion' ? 'motion' : 'artifacts'
}
