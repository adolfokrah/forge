import { shell, type WebContents } from 'electron'
import { access } from 'fs/promises'
import { join } from 'path'
import type { PreviewStatus } from '@shared/models'
import { getProject } from '../projects/store'
import { prepareProject } from '../projects/setup'
import { hasNoSite } from '../projects/grow'
import { getAppSettings } from '../settings/app-settings'
import { previewStatus, releaseAttached } from './dev-server'
import { capture, pageInfo, type PageInfo, type Rect } from './inspect'
import { pageShot, savedShot } from './page-shot'
import { previewContents } from './preview-view'
import { browserAddress } from './view-rules'

// What the preview buttons do: start, take over, open, and the picture and page tools
// that need the preview to be running first.

/** Whether the folder has a site Forge knows how to start (package.json or a start file). */
async function hasSite(dir: string): Promise<boolean> {
  return Promise.any(['package.json', '.forge/start.json'].map((f) => access(join(dir, f)))).then(
    () => true,
    () => false
  )
}

/** Projects whose preview the person started by hand this session (auto-start is off). */
const started = new Set<string>()

/** The running preview's address, or an error when it isn't running yet. */
export function runningUrl(projectId: string): string {
  const status = previewStatus(projectId)
  if (status.state !== 'running') throw new Error('The preview is not running yet.')
  return status.url
}

/** The preview's state, bringing a stopped preview back when it should be running. */
export async function previewStatusAndResume(projectId: string): Promise<PreviewStatus> {
  const status = previewStatus(projectId)
  // Reopening a project (or restarting Forge) brings its preview back, unless the
  // person turned that off in Settings: then it waits for the Start button.
  if (status.state === 'stopped' && (getAppSettings().autoStartPreview || started.has(projectId))) {
    const project = await getProject(projectId)
    // A video project has no site to start until the person asks the AI for one.
    if (!hasNoSite(project) || (await hasSite(project.path))) void prepareProject(project)
  }
  return status
}

/** Starts the preview from the person's click, and keeps it coming back this session. */
export async function startPreviewByHand(projectId: string): Promise<void> {
  started.add(projectId)
  void prepareProject(await getProject(projectId))
}

/** A picture of part of the preview, once it's running. */
export async function capturePreview(
  contents: WebContents,
  projectId: string,
  f: Rect
): Promise<Uint8Array> {
  runningUrl(projectId)
  return capture(contents, {
    x: Math.round(f.x),
    y: Math.round(f.y),
    width: Math.round(f.width),
    height: Math.round(f.height)
  })
}

/** The page the preview shows, or null when it isn't running. */
export async function previewPage(
  contents: WebContents,
  projectId: string
): Promise<PageInfo | null> {
  const status = previewStatus(projectId)
  return status.state === 'running' ? pageInfo(contents, status.url) : null
}

/** A picture of a page for the chat's preview card. */
export async function previewShot(id: string, page: string, k: string): Promise<string> {
  const saved = await savedShot(k)
  return saved ?? pageShot(runningUrl(id), page, k)
}

/** Stops the server Forge attached to and runs Forge's own preview instead. */
export async function takeOverPreview(projectId: string): Promise<void> {
  const project = await getProject(projectId)
  await releaseAttached(project.id, project.path)
  void prepareProject(await getProject(project.id), { attach: false })
}

/**
 * Opens what the preview shows in the person's browser: the tab that shows (another
 * website, or the site's page it's on), else the site's home page.
 */
export async function openPreviewInBrowser(projectId: string): Promise<void> {
  const status = previewStatus(projectId)
  if (status.state !== 'running') throw new Error('The preview is not running yet.')
  // Only the local preview address is ever opened from here.
  if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+\/$/.test(status.url))
    throw new Error('Unexpected preview address.')
  await shell.openExternal(browserAddress(previewContents()?.getURL() ?? '', status.url))
}
