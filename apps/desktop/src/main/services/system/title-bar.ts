import { BrowserWindow, type WebContents } from 'electron'

/** Windows/Linux: the window buttons drawn over the title bar follow Forge's theme. */
export function setTitleBarTheme(sender: WebContents, theme: unknown): null {
  const win = BrowserWindow.fromWebContents(sender)
  if (!win || process.platform === 'darwin') return null
  const dark = theme !== 'light'
  win.setTitleBarOverlay({
    color: dark ? '#181818' : '#f8f8f8',
    symbolColor: dark ? '#cccccc' : '#3b3b3b',
    height: 35
  })
  return null
}
