import { appWindowFor, forgetAppWindow } from '../browser/app-windows'
import { stopPreview } from './dev-server'
import { startPreviewByHand } from './control'

// The person's buttons for a desktop app's own window (it runs outside Forge).

/** Brings the app's window to the front. */
export async function showAppWindow(projectId: string): Promise<null> {
  const win = await appWindowFor(projectId)
  await win.send('Page.bringToFront', {})
  return null
}

/** Closes the app and starts it again (after changes to its main process, say). */
export async function restartApp(projectId: string): Promise<null> {
  forgetAppWindow(projectId)
  stopPreview(projectId)
  await startPreviewByHand(projectId)
  return null
}
