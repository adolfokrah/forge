import { revealProjectsFolder, useProjectsFolder } from '@renderer/queries/settings'

/** Where projects are saved, and showing that folder in the file manager. */
export function useProjectsLocation(): {
  folder: string | null
  revealProjectsFolder: typeof revealProjectsFolder
} {
  const folder = useProjectsFolder()
  return { folder, revealProjectsFolder }
}
