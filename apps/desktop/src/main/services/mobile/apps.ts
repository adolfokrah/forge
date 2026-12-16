import type { Project, ProjectApps } from '@shared/models'
import { readStartConfig } from '../projects/package-manager'

/**
 * What a project runs: a website, a mobile app, or both. A mobile app project runs only its
 * Expo app, unless .forge/start.json gives the mobile app a command of its own (`phone`):
 * then `start` is a website next to it.
 */
export async function projectApps(project: Project): Promise<ProjectApps> {
  const config = await readStartConfig(project.path)
  const ownPhone = !!config?.phone
  return {
    website: project.kind !== 'mobile' || ownPhone,
    phone: project.kind === 'mobile' || ownPhone
  }
}
