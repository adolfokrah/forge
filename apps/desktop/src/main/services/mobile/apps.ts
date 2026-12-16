import type { Project, ProjectApps } from '@shared/models'
import { readStartConfig } from '../projects/package-manager'
import { PHONE_PROCESS, processStatus } from '../preview/processes'

/**
 * What a project runs: a website, a mobile app, or both. A mobile app project runs only its
 * Expo app, unless .forge/start.json gives the mobile app a command of its own (`phone`):
 * then `start` is a website next to it.
 */
export async function projectApps(project: Project): Promise<ProjectApps> {
  const config = await readStartConfig(project.path)
  // The mobile app runs as its own process (start file, or the AI's run_server "Mobile
  // app"): the project's main server is then a website.
  const ownPhone = !!config?.phone || !!processStatus(project.id, PHONE_PROCESS)
  return {
    website: project.kind !== 'mobile' || ownPhone,
    phone: project.kind === 'mobile' || ownPhone
  }
}
