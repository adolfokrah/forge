import { useProject } from '@renderer/queries/projects'
import type { Tab } from '../lib/project-tabs'

/** The tab a project opens on: Motion for a video project, else the Preview. */
export function useOpensOn(projectId: string): Tab {
  return useProject(projectId)?.kind === 'motion' ? 'motion' : 'preview'
}
