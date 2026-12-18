import type { Project, ProjectApps } from '@shared/models'
import { readStartConfig } from '../projects/package-manager'
import { PHONE_PROCESS, processStatus } from '../preview/processes'

/**
 * What a project runs: a website, a mobile app, or both (a desktop app is neither). A mobile app project runs only its
 * Expo app, unless .forge/start.json gives the mobile app a command of its own (`phone`):
 * then `start` is a website next to it.
 */
export async function projectApps(project: Project): Promise<ProjectApps> {
  const config = await readStartConfig(project.path)
  // The mobile app runs as its own process (start file, or the AI's run_server "Mobile
  // app"): the project's main server is then a website.
  const ownPhone = !!config?.phone || !!processStatus(project.id, PHONE_PROCESS)
  return {
    // A desktop app runs in its own window: it isn't published to the web.
    website: (project.kind !== 'mobile' && project.kind !== 'desktop') || ownPhone,
    phone: project.kind === 'mobile' || ownPhone
  }
}
