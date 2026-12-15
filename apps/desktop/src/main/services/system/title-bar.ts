import { BrowserWindow, nativeTheme, type WebContents } from 'electron'

/** Windows/Linux: the window buttons drawn over the window's top right follow Forge's theme. */
export function setTitleBarTheme(sender: WebContents, theme: unknown): null {
  const win = BrowserWindow.fromWebContents(sender)
  const dark = theme !== 'light'
  // The sidebar's blur (macOS vibrancy, Windows acrylic) follows the app's theme.
  nativeTheme.themeSource = dark ? 'dark' : 'light'
  if (!win || process.platform === 'darwin') return null
  win.setTitleBarOverlay({
    color: dark ? '#111114' : '#f2f2f2',
    symbolColor: dark ? '#888889' : '#6e6e6e',
    height: 35
  })
  return null
}
