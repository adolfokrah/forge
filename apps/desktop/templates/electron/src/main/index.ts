import { app, BrowserWindow, shell } from 'electron'
import { join } from 'path'

// The app's main process: it opens the window and does what a web page can't (files,
// menus, notifications), handing it to the window through the preload.

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 640,
    minHeight: 480,
    show: false,
    title: 'New app',
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      contextIsolation: true,
      sandbox: true
    }
  })
  win.once('ready-to-show', () => win.show())
  // Links to websites open in the browser, never inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url)
    return { action: 'deny' }
  })
  if (process.env.ELECTRON_RENDERER_URL) void win.loadURL(process.env.ELECTRON_RENDERER_URL)
  else void win.loadFile(join(import.meta.dirname, '../renderer/index.html'))
}

// Tests run the app with a fresh data folder, so they never touch the person's own data.
if (process.env.APP_TEST_DATA) app.setPath('userData', process.env.APP_TEST_DATA)

app.whenReady().then(() => {
  createWindow()
  // macOS: clicking the Dock icon with no window open opens one.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
