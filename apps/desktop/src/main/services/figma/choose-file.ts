import { BrowserWindow, dialog, type WebContents } from 'electron'

/** Asks the person for a local .fig file; null when they cancel. */
export async function chooseFigmaFile(sender: WebContents): Promise<string | null> {
  const win = BrowserWindow.fromWebContents(sender)
  const opts: Electron.OpenDialogOptions = {
    title: 'Choose a Figma file',
    message: 'In Figma: File, Save local copy. Then choose the .fig file here.',
    filters: [{ name: 'Figma design', extensions: ['fig'] }],
    properties: ['openFile']
  }
  const res = win ? await dialog.showOpenDialog(win, opts) : await dialog.showOpenDialog(opts)
  return res.canceled ? null : (res.filePaths[0] ?? null)
}
