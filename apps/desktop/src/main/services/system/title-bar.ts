import { BrowserWindow, type WebContents } from 'electron'

/** Windows/Linux: the window buttons drawn over the window's top right follow Forge's theme. */
export function setTitleBarTheme(sender: WebContents, theme: unknown): null {
  const win = BrowserWindow.fromWebContents(sender)
  if (!win || process.platform === 'darwin') return null
  const dark = theme !== 'light'
  win.setTitleBarOverlay({
    color: dark ? '#0f0f0f' : '#f7f7f7',
    symbolColor: dark ? '#a0a0a0' : '#5c5c5c',
    height: 35
  })
  return null
}
