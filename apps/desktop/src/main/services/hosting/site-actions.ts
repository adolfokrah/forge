import type { HostingStatus, PublishedSite } from '@shared/models'
import { loadToken } from '../github/auth'
import { runBlocked } from '../projects/setup'
import { getProject } from '../projects/store'
import { openLink } from '../system/open-link'
import { hasUnpublishedChanges, publish, publishedSite, suggestName } from './publish'

// The steps behind the Publish panel's buttons, so the IPC handlers stay thin.

/** What the Publish panel shows for a project. */
export async function hostingStatus(projectId: string): Promise<HostingStatus> {
  const project = await getProject(projectId)
  return {
    site: publishedSite(projectId),
    suggested: suggestName(project.name),
    githubConnected: !!loadToken(),
    hasChanges: await hasUnpublishedChanges(projectId, project.path)
  }
}

/** Builds and publishes the project under the given name, once its build may run. */
export async function publishProject(projectId: string, name: string): Promise<PublishedSite> {
  const project = await getProject(projectId)
  // Publishing runs the project's build script, so it needs the same approval as the preview.
  const blocked = await runBlocked(project)
  if (blocked) throw new Error(blocked)
  return publish(projectId, project.path, name)
}

/** Opens the published site: in Forge's browser or the person's own, as they choose. */
export async function openPublishedSite(projectId: string): Promise<void> {
  const site = publishedSite(projectId)
  // The address comes from Forge Cloud; only ever open it as a web page.
  if (site && /^https:\/\//.test(site.url)) openLink(site.url)
}
