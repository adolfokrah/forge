import { readdir } from 'fs/promises'
import { join } from 'path'
import type { Project } from '@shared/models'
import { slugify, uniqueSlug } from '../projects/naming'
import { projectsDir } from '../projects/paths'
import { addProject } from '../projects/store'
import { cloneRepo } from './projects'

/** Clones a GitHub repository into a new folder and adds it as a project. */
export async function cloneAsProject(fullName: string): Promise<Project> {
  const name = fullName.split('/')[1]
  const root = projectsDir()
  const taken = new Set(await readdir(root).catch(() => [] as string[]))
  const dir = join(root, uniqueSlug(slugify(name), taken))
  await cloneRepo(fullName, dir)
  // The AI works out how to install and start it (see agent-instructions.md).
  return addProject(name, dir, { needsSetup: true })
}
