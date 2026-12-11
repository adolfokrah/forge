import type { WebContents } from 'electron'
import { writeProjectFile } from '../files/safe-write'
import { previewStatus } from '../preview/dev-server'
import { siteComponents } from '../preview/inspect'

// The site's components as the preview draws them, saved for the AI to rebuild.

/**
 * Reads the site's components as the preview draws them, for the AI to rebuild; saved in
 * a brief file. Null when the preview isn't showing (the AI then reads the code only).
 */
export async function readSiteComponents(
  sender: WebContents,
  projectId: string,
  dir: string
): Promise<{ file: string; page: string; kinds: string[] } | null> {
  const status = previewStatus(projectId)
  if (status.state !== 'running') return null
  const found = await siteComponents(sender, status.url)
  if (!found) return null
  const file = '.forge/artifacts/briefs/site-components.json'
  await writeProjectFile(dir, file, JSON.stringify(found, null, 1))
  const kinds = Object.entries((found.found ?? {}) as Record<string, unknown[]>).map(
    ([k, v]) => `${k} ×${v.length}`
  )
  return { file, page: String(found.page ?? '/'), kinds }
}
