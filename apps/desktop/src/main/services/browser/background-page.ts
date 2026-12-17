import { BrowserWindow, type WebContents, type WebFrameMain } from 'electron'
import { PREVIEW_PARTITION } from '../preview/preview-view'
import type { Rect } from '../preview/inspect'

// When the person is elsewhere in Forge (another project, Settings), the AI still checks
// its work: its project's site opens in a hidden window of its own, the size of a laptop
// screen, with the preview's cookies. Nothing shows; it closes when the reply ends.

const SIZE = { width: 1280, height: 800 }
const pages = new Map<string, BrowserWindow>()

/** The project's hidden page, while the AI uses one. */
export function backgroundContents(projectId: string): WebContents | null {
  const win = pages.get(projectId)
  return win && !win.isDestroyed() ? win.webContents : null
}

/** Whether the AI already checks this project out of sight in this reply. */
export function hasBackgroundPage(projectId: string): boolean {
  const win = pages.get(projectId)
  return !!win && !win.isDestroyed()
}

/** The project's site in its hidden window (opened and loaded on first use). */
export async function backgroundPage(
  projectId: string,
  url: string
): Promise<{ contents: WebContents; frame: WebFrameMain; rect: Rect }> {
  let win = pages.get(projectId)
  if (!win || win.isDestroyed()) {
    win = new BrowserWindow({
      show: false,
      ...SIZE,
      webPreferences: {
        offscreen: true,
        partition: PREVIEW_PARTITION,
        backgroundThrottling: false,
        contextIsolation: true, // SECURITY: never disable
        sandbox: true, // SECURITY: never disable
        nodeIntegration: false, // SECURITY: never enable
        webviewTag: false
      }
    })
    // A page here never opens more windows.
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    pages.set(projectId, win)
    win.on('closed', () => pages.delete(projectId))
    await win.loadURL(url).catch(() => null)
  }
  const contents = win.webContents
  return { contents, frame: contents.mainFrame, rect: { x: 0, y: 0, ...SIZE } }
}

/** Closes a project's hidden window (its reply ended). */
export function closeBackgroundPage(projectId: string): void {
  const win = pages.get(projectId)
  pages.delete(projectId)
  if (win && !win.isDestroyed()) win.destroy()
}
