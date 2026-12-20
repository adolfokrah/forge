import type { Project, PublishedSite } from '@shared/models'

/** The chip on a recent project: what it is, or where it's live. */
export interface ProjectStatus {
  label: string
  /** Published on Forge hosting: shown in green. */
  live: boolean
}

const KIND_LABEL: Record<NonNullable<Project['kind']>, string> = {
  web: 'Local',
  design: 'Design',
  motion: 'Motion',
  mobile: 'Mobile app',
  desktop: 'Desktop app'
}

/** A site's address without the scheme: "forgeai.run". */
export function siteHost(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/.*$/, '')
}

/** "Live · address" for a published site, else what kind of project it is. */
export function projectStatus(
  kind: Project['kind'],
  site: Pick<PublishedSite, 'url'> | null
): ProjectStatus {
  if (site) return { label: `Live · ${siteHost(site.url)}`, live: true }
  return { label: KIND_LABEL[kind ?? 'web'], live: false }
}
