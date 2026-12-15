import { useProject } from '@renderer/queries/projects'
import type { Tab } from '../lib/project-tabs'

/** The tab a project opens on: Motion for a video project, Design for a design project, else the Preview. */
export function useOpensOn(projectId: string): Tab {
  const kind = useProject(projectId)?.kind
  return kind === 'motion' ? 'motion' : kind === 'design' ? 'artifacts' : 'preview'
}
