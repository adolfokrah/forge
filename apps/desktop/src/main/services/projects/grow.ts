import { readFile } from 'fs/promises'
import { join } from 'path'
import type { Project } from '@shared/models'
import { grownKind } from './project-kind'
import { updateProject } from './store'

/**
 * After a reply in a design project: when the AI set up a website or a mobile app in it, the
 * project becomes that kind (so its Preview, Publish and notes follow). Returns the project.
 */
export async function growDesignProject(project: Project): Promise<Project> {
  if (project.kind !== 'design') return project
  const kind = grownKind(
    await readFile(join(project.path, 'package.json'), 'utf-8').catch(() => null)
  )
  if (kind === 'design') return project
  return updateProject(project.id, { kind })
}

/** Projects with no site to start (yet): a video project, or a design project. */
export function hasNoSite(project: Project): boolean {
  return project.kind === 'motion' || project.kind === 'design'
}
