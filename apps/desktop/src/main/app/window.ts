import { BrowserWindow, shell, webFrameMain } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import icon from '../../../resources/icon.png?asset'
import { setMainWindow } from '../lib/main-window'
import { PREVIEW_FRAME_NAME } from '@shared/constants'
import { emit } from '../lib/events'
import { isLocalOrigin } from './security'

/** Opens Forge's main window, locked down so links and frames stay where they belong. */
export function createWindow(): void {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 600,
    show: false,
    title: 'Forge',
    // macOS: the real traffic lights sit in Forge's own title bar. Windows and
    // Linux: Forge's bar with the system's minimise/maximise/close drawn over it.
    ...(process.platform === 'darwin'
      ? { titleBarStyle: 'hiddenInset' as const, trafficLightPosition: { x: 14, y: 12 } }
      : {
          titleBarStyle: 'hidden' as const,
          titleBarOverlay: { color: '#181818', symbolColor: '#cccccc', height: 35 }
        }),
    backgroundColor: '#1F1F1F',
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true, // SECURITY: never disable
      sandbox: true, // SECURITY: never disable
      nodeIntegration: false, // SECURITY: never enable
      webviewTag: false
    }
  })

  setMainWindow(win)
  win.on('ready-to-show', () => win.show())

  // Only https links leave the app, and they open in the user's browser. A site in the
  // preview (it sends itself as the referrer) can't open them on its own.
  win.webContents.setWindowOpenHandler(({ url, referrer }) => {
    if (url.startsWith('https:') && !isLocalOrigin(referrer.url)) shell.openExternal(url)
    // The preview opening a new window (a checkout): it goes there itself instead, with
    // the "Outside your site" bar, so sites without a fallback still get their page.
    else if (url.startsWith('https:')) {
      const preview = win.webContents.mainFrame.frames.find(
        (f) => f.name === PREVIEW_FRAME_NAME && sameOrigin(f.url, referrer.url)
      )
      void preview
        ?.executeJavaScript(`location.assign(${JSON.stringify(url)})`)
        .catch(() => undefined)
    }
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (event, url) => {
    if (url !== win.webContents.getURL()) event.preventDefault()
  })
  // Forge's own frames (the preview, a version) only ever show a local dev server; the
  // site inside may still embed whatever it likes in its own frames. The live preview
  // may also go to https pages, so a checkout's payment page works in it; the preview's
  // bar then says it's outside the site and offers the way back.
  win.webContents.on('will-frame-navigate', (event) => {
    if (event.isMainFrame || event.frame?.parent !== win.webContents.mainFrame) return
    if (isLocalOrigin(event.url) || event.url === 'about:blank') return
    const preview = event.frame?.name === PREVIEW_FRAME_NAME
    if (!(preview && event.url.startsWith('https:'))) event.preventDefault()
  })
  win.webContents.on(
    'did-frame-navigate',
    (_e, url, _code, _status, isMainFrame, processId, routingId) => {
      if (isMainFrame) return
      const frame = webFrameMain.fromId(processId, routingId)
      if (frame?.parent !== win.webContents.mainFrame || frame.name !== PREVIEW_FRAME_NAME) return
      emit('preview:outside', { url: isLocalOrigin(url) || url === 'about:blank' ? null : url })
    }
  )

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

/** Whether two addresses are on the same site (scheme, host and port). */
function sameOrigin(a: string, b: string): boolean {
  try {
    return new URL(a).origin === new URL(b).origin
  } catch {
    return false
  }
}
