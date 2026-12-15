import type { Project } from '@shared/models'
import { revealProject, useProjectList } from '@renderer/queries/projects'
import { revealProjectsFolder, useProjectsFolder } from '@renderer/queries/settings'

/** Where projects are saved, the projects on this computer, and showing them in the file manager. */
export function useProjectsLocation(): {
  folder: string | null
  projects: Project[]
  revealProjectsFolder: () => void
  revealProject: (projectId: string) => void
} {
  const folder = useProjectsFolder()
  const { projects } = useProjectList()
  return {
    folder,
    projects,
    revealProjectsFolder: () => void revealProjectsFolder(),
    revealProject
  }
}
