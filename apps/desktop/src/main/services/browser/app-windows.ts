import { getProject } from '../projects/store'
import { previewStatus } from '../preview/dev-server'
import { AppWindow } from './app-window'
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))
import { ToolError } from './tool-error'

// The desktop app windows the browser tools work in: one per project, connected on first
// use and again after the app restarts (its window is a new page then).

const windows = new Map<string, AppWindow>()

/** Whether the project is a desktop app: its "preview" is its own window. */
export async function isDesktopProject(projectId: string): Promise<boolean> {
  return (await getProject(projectId).catch(() => null))?.kind === 'desktop'
}

/** The project's connected app window, or null (not a desktop app, or not connected yet). */
export function connectedWindow(projectId: string): AppWindow | null {
  const win = windows.get(projectId)
  return win && !win.isDestroyed() ? win : null
}

/** Connects to the running app's window, waiting for it to open (up to 60 seconds). */
export async function appWindowFor(projectId: string): Promise<AppWindow> {
  const open = connectedWindow(projectId)
  if (open) return open
  const status = previewStatus(projectId)
  if (status.state !== 'running')
    throw new ToolError(
      status.state === 'starting'
        ? 'The app is still starting. Wait a moment, then try again.'
        : 'The app isn’t running. Ask the person to press Start, or start it with run_server.'
    )
  const port = Number(new URL(status.url).port)
  for (let i = 0; i < 120; i++) {
    const win = await AppWindow.connect(port).catch(() => null)
    if (win) {
      windows.set(projectId, win)
      win.once('destroyed', () => {
        if (windows.get(projectId) === win) windows.delete(projectId)
      })
      return win
    }
    await sleep(500)
  }
  throw new ToolError('The app is running but its window didn’t open. Check Logs (Desktop app).')
}

/** Lets go of the project's window (the app stopped). */
export function forgetAppWindow(projectId: string): void {
  windows.get(projectId)?.close()
  windows.delete(projectId)
}
