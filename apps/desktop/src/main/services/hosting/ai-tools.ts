import { emit } from '../../lib/events'
import { allowed } from '../browser/permission'
import { getProject } from '../projects/store'
import { pairedWith } from '@shared/domain-pairs'
import { domainText, statusText } from './ai-text'
import {
  checkName,
  checkDomain,
  connectDomain,
  disconnectDomain,
  siteDomains,
  unpublish
} from './publish'
import { hostingStatus, publishProject } from './site-actions'

// What the AI can do on Forge hosting (the person asks it to publish, update the site or
// connect a domain). Each step that changes what the public sees asks the person first,
// with the same card as any other permission. Buying a domain or a plan stays in Forge.

const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/

const changed = (projectId: string): void => emit('hosting:changed', { projectId })

/** Whether the site is live, where, whether it needs an update, and its domains. */
export async function siteStatusForAi(projectId: string): Promise<string> {
  const status = await hostingStatus(projectId)
  const domains = status.site ? await siteDomains(projectId).catch(() => null) : null
  return statusText(status, domains)
}

/** Publishes the project (or updates the live site) once the person says yes. */
export async function publishForAi(projectId: string, wanted: string | null): Promise<string> {
  const status = await hostingStatus(projectId)
  if (!status.githubConnected)
    return 'Publishing needs the GitHub sign-in (it says who owns the site). Ask the person to sign in with GitHub from Save › Save to GitHub, then try again.'
  const name = status.site?.name ?? (wanted?.trim().toLowerCase() || status.suggested)
  if (!status.site) {
    if (!NAME.test(name) || name.length < 3 || name.length > 40)
      return `"${name}" can't be a site name: use 3 to 40 lowercase letters, numbers and single dashes.`
    const free = await checkName(name)
    if (!free.available && !free.mine)
      return `${name}.forge-app.site is taken${free.reason ? ` (${free.reason})` : ''}. Pick another name and call site_publish again.`
  }
  const url = status.site?.url ?? `https://${name}.forge-app.site`
  const { name: project } = await getProject(projectId)
  const ok = await allowed(
    projectId,
    status.site ? `Update ${url}?` : `Publish ${project}?`,
    status.site
      ? 'The AI wants to publish your latest changes to the live site.'
      : `The AI wants to put your site on the web at ${url}. Anyone with the link can see it.`
  )
  if (!ok) return 'The person said no: the site was not published.'
  const site = await publishProject(projectId, name)
  changed(projectId)
  return site.problem
    ? `Published at ${site.url}, but the live site answers with an error: ${site.problem}. Read it, fix the cause and publish again.`
    : `Published: ${site.url} is live.`
}

/** Takes the site off the web once the person says yes. */
export async function unpublishForAi(projectId: string): Promise<string> {
  const status = await hostingStatus(projectId)
  if (!status.site) return 'The site is not published.'
  const ok = await allowed(
    projectId,
    `Take ${status.site.url} offline?`,
    'The AI wants to unpublish your site. Visitors will no longer reach it.'
  )
  if (!ok) return 'The person said no: the site stays live.'
  await unpublish(projectId)
  changed(projectId)
  return `Unpublished: ${status.site.url} is offline.`
}

/** Connects a domain the person owns to the live site, and says which DNS records to add. */
export async function connectDomainForAi(projectId: string, hostname: string): Promise<string> {
  const host = hostname
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
  const status = await hostingStatus(projectId)
  if (!status.site) return 'Publish the site first (site_publish), then connect the domain.'
  const ok = await allowed(
    projectId,
    `Connect ${host}?`,
    `The AI wants to point ${host} (and its www or bare form) at your site. You then add a few DNS records where you bought the domain.`
  )
  if (!ok) return 'The person said no: the domain was not connected.'
  const domain = await connectDomain(projectId, host)
  changed(projectId)
  // bakery.com comes with www.bakery.com (and back): give the records for both.
  const all = await siteDomains(projectId).catch(() => null)
  // Matched on the saved hostname (the server tidies what was typed: bakery.com. is bakery.com).
  const partner = pairedWith(all?.domains ?? [], domain)
  const pair = (all?.domains ?? []).filter((d) => d.hostname === partner)
  return [domainText(domain), ...pair.map(domainText)].join('\n\n')
}

/** Where a connected domain stands. */
export async function checkDomainForAi(projectId: string, hostname: string): Promise<string> {
  const domain = await checkDomain(projectId, hostname.trim().toLowerCase())
  changed(projectId)
  return domainText(domain)
}

/** Disconnects a domain from the site once the person says yes. */
export async function disconnectDomainForAi(projectId: string, hostname: string): Promise<string> {
  const host = hostname.trim().toLowerCase()
  // A bare domain and its www go together: name both before removing them.
  const all = await siteDomains(projectId).catch(() => null)
  const listed = all?.domains.find((d) => d.hostname === host)
  const partner = listed ? pairedWith(all?.domains ?? [], listed) : null
  const names = partner ? `${host} and ${partner}` : host
  const ok = await allowed(
    projectId,
    `Disconnect ${names}?`,
    `The AI wants to stop ${names} from showing your site.`
  )
  if (!ok) return 'The person said no: the domain stays connected.'
  await disconnectDomain(projectId, host)
  changed(projectId)
  return `Disconnected ${names}.`
}
