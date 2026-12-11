import type { WebContents, WebFrameMain } from 'electron'
import { getMainWindow } from '../../lib/main-window'
import { emit } from '../../lib/events'
import { previewStatus } from '../preview/dev-server'
import { previewFrame, type Rect } from '../preview/inspect'
import * as page from './page-scripts'
import { ToolError } from './tool-error'

// Finding the live preview inside Forge's window and running page scripts in it.
// Only the project's own preview is reachable; other sites are refused.

/** Waits the given time. */
export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

/** Forge's own window contents, where the preview iframe lives. */
export function appContents(): WebContents {
  const win = getMainWindow()
  if (!win) throw new ToolError('Forge has no open window.')
  return win.webContents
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

/** The preview iframe, after asking Forge to show it (it may be on another tab). */
export async function frameFor(
  projectId: string
): Promise<{ contents: WebContents; frame: WebFrameMain; rect: Rect }> {
  const url = previewUrl(projectId)
  const contents = appContents()
  emit('preview:control', { projectId, action: 'show' })
  for (let i = 0; i < 20; i++) {
    const frame = previewFrame(contents, url)
    const rect = (await contents
      .executeJavaScript(
        `(() => { const f = document.querySelector('.preview-stage iframe.site-frame'); if (!f || !f.offsetParent) return null; const r = f.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) } })()`
      )
      .catch(() => null)) as Rect | null
    if (frame && rect && rect.width > 0) return { contents, frame, rect }
    await sleep(150)
  }
  throw new ToolError(
    'The preview is not on screen. The person may have left this project; ask them to open its Preview tab.'
  )
}

/** The preview frame right now (it is replaced when the page changes). */
export function frameOf(projectId: string, contents: WebContents): WebFrameMain {
  const frame = previewFrame(contents, previewUrl(projectId))
  if (!frame) throw new ToolError('The preview went away.')
  return frame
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
  const url = previewUrl(projectId)
  const contents = appContents()
  let last = { path: '', title: '' }
  for (let i = 0; i < 40; i++) {
    await sleep(i === 0 ? 350 : 200)
    const frame = previewFrame(contents, url)
    if (!frame) continue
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
