import type { WebContents, WebFrameMain } from 'electron'
import { emit } from '../../lib/events'
import { previewStatus } from '../preview/dev-server'
import type { Rect } from '../preview/inspect'
import { previewContents, previewRect, previewScope, previewShowing } from '../preview/preview-view'
import { backgroundContents, backgroundPage, hasBackgroundPage } from './background-page'
import * as page from './page-scripts'
import * as more from './page-scripts-more'
import { watchNetwork } from './network-log'
import { ToolError } from './tool-error'
import { ensurePreview } from './ensure-preview'
import { appWindowFor, connectedWindow, isDesktopProject } from './app-windows'

// Finding the live preview's active tab and running page scripts in it. Tab 1 is the
// project's own site; other tabs hold pages it opened, or the AI did (open_tab).

/** Waits the given time. */
export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

/** The page the AI works on (the preview, or its hidden page), or an error it can act on. */
export function appContents(projectId: string): WebContents {
  const wc =
    (connectedWindow(projectId) as unknown as WebContents | null) ??
    backgroundContents(projectId) ??
    previewContents()
  if (!wc) throw new ToolError('The preview is not showing yet. Ask the person to open it.')
  return wc
}

/** The running preview's address, or an error the AI can act on. */
export function previewUrl(projectId: string): string {
  const status = previewStatus(projectId)
  if (status.state !== 'running')
    throw new ToolError(
      status.state === 'failed'
        ? `The preview is not running: ${status.message}`
        : 'The preview is not running yet. Wait for it to start, then try again.'
    )
  return status.url
}

/**
 * The preview's page, after asking Forge to show it (it may be on another tab). The
 * preview is its own browser view, so `rect` is its whole box from (0, 0). When the person
 * is elsewhere in Forge, the project's site in a hidden window of its own instead.
 */
export async function frameFor(
  projectId: string
): Promise<{ contents: WebContents; frame: WebFrameMain; rect: Rect }> {
  // Not running: Forge starts it, as the person's Start button would.
  await ensurePreview(projectId)
  // A desktop app: its own window, not a preview in Forge (app-window.ts).
  if (await isDesktopProject(projectId)) {
    const win = await appWindowFor(projectId)
    await win.mainFrame.executeJavaScript(more.DIALOG_GUARD).catch(() => null)
    const contents = win as unknown as WebContents
    void watchNetwork(contents)
    return {
      contents,
      frame: win.mainFrame as unknown as WebFrameMain,
      rect: await win.viewport()
    }
  }
  // The person is in another project (its preview is the one in Forge), or this reply
  // already works out of sight: no need to wait for this project's preview to show.
  const elsewhere =
    (previewScope() !== '' && previewScope() !== projectId) || hasBackgroundPage(projectId)
  if (!elsewhere) emit('preview:control', { projectId, action: 'show' })
  for (let i = 0; i < (elsewhere ? 0 : 20); i++) {
    const contents = previewContents()
    const frame = contents && !contents.isDestroyed() ? contents.mainFrame : null
    const rect = previewRect()
    // Only this project's preview: another project's site may be the one on screen.
    if (contents && frame && previewScope() === projectId && previewShowing() && rect.width > 0) {
      // Dialogs never freeze the page while the AI works; its requests are kept.
      await frame.executeJavaScript(more.DIALOG_GUARD).catch(() => null)
      void watchNetwork(contents)
      return { contents, frame, rect }
    }
    await sleep(150)
  }
  // The person is in another project or another part of Forge: check the site out of sight.
  const hidden = await backgroundPage(projectId, previewUrl(projectId))
  await hidden.frame.executeJavaScript(more.DIALOG_GUARD).catch(() => null)
  void watchNetwork(hidden.contents)
  return hidden
}

/** The active tab's page right now (its frame is replaced when the page changes). */
export function frameOf(projectId: string, contents: WebContents): WebFrameMain {
  previewUrl(projectId)
  if (contents.isDestroyed()) throw new ToolError('That tab was closed.')
  return contents.mainFrame
}

/** Runs a page script in the preview frame. */
export async function run<T>(frame: WebFrameMain, script: string): Promise<T> {
  try {
    return (await frame.executeJavaScript(script, true)) as T
  } catch (e) {
    throw new ToolError(`The page did not respond: ${(e as Error).message}`)
  }
}

/** Waits for a page change (if any) to finish loading, then says where we are. */
export async function settle(
  projectId: string,
  before?: string
): Promise<{ path: string; title: string }> {
  previewUrl(projectId)
  const contents = appContents(projectId)
  let last = { path: '', title: '' }
  for (let i = 0; i < 40; i++) {
    await sleep(i === 0 ? 350 : 200)
    if (contents.isDestroyed()) break
    const frame = contents.mainFrame
    const s = (await frame.executeJavaScript(page.READY).catch(() => null)) as {
      path: string
      title: string
      ready: string
    } | null
    if (s && s.ready === 'complete') {
      last = s
      if (before === undefined || i > 2 || s.path !== before) return s
    }
  }
  return last
}
