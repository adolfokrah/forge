import type { BrowserWindow } from 'electron'

// Forge's one app window. Tools that act on the app's page use this, never "the first
// window there is" (a sign-in or screenshot window could be another one).

let main: BrowserWindow | null = null

export function setMainWindow(win: BrowserWindow): void {
  main = win
  win.on('closed', () => {
    if (main === win) main = null
  })
}

export function getMainWindow(): BrowserWindow | null {
  return main && !main.isDestroyed() ? main : null
}
