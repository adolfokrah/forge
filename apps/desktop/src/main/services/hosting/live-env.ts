import type { LiveEnv } from '@shared/models'
import { getProject } from '../projects/store'
import { readEnv } from '../settings/project-settings'
import { cloud } from './cloud-client'
import { compareEnv } from './env-status'
import { publishedSite } from './site-record'

/** What Forge Cloud recorded at the last publish (apps/cloud/src/site-env.ts). */
interface LiveEnvView {
  known: boolean
  publishedAt: string
  server: boolean
  secrets: { name: string; hash: string }[]
  vars: string[]
}

/** The project's .env.local against what its live site runs with. */
export async function liveEnv(projectId: string): Promise<LiveEnv> {
  const site = publishedSite(projectId)
  if (!site) throw new Error('This project isn’t published yet.')
  const view = await cloud<LiveEnvView>(`/v1/sites/${encodeURIComponent(site.name)}/env`)
  // Both sides have to have recorded the publish: Forge Cloud the server secrets, this
  // computer the page values.
  const known = view.known && site.pageEnv !== undefined
  const local = await readEnv((await getProject(projectId)).path)
  return {
    known,
    publishedAt: view.publishedAt,
    server: view.server,
    rows: known
      ? compareEnv(
          local,
          {
            secrets: Object.fromEntries(view.secrets.map((s) => [s.name, s.hash])),
            server: view.server
          },
          site.pageEnv ?? {}
        )
      : [],
    vars: view.vars
  }
}
