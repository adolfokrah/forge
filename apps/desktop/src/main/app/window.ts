import { BrowserWindow } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import icon from '../../../resources/icon.png?asset'
import { setMainWindow } from '../lib/main-window'
import { isLocalOrigin } from './security'
import { openLink } from '../services/system/open-link'
import { isVideoEmbed } from '@shared/video-embed'

/** Opens Forge's main window, locked down so links and frames stay where they belong. */
export function createWindow(): void {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 600,
    show: false,
    title: 'Forge',
    // No title bar: the window is dragged by the top of its columns. macOS: the traffic
    // lights sit over the sidebar's top row. Windows and Linux: the system's
    // minimise/maximise/close are drawn over the top right.
    ...(process.platform === 'darwin'
      ? {
          titleBarStyle: 'hiddenInset' as const,
          trafficLightPosition: { x: 14, y: 14 },
          // The sidebar shows the desktop through a blur (the page leaves it see-through).
          vibrancy: 'sidebar' as const,
          visualEffectState: 'active' as const,
          backgroundColor: '#00000000'
        }
      : {
          titleBarStyle: 'hidden' as const,
          titleBarOverlay: { color: '#111114', symbolColor: '#888889', height: 35 },
          // Windows 11: the same blur through Mica's acrylic (older Windows ignores it).
          ...(process.platform === 'win32'
            ? { backgroundMaterial: 'acrylic' as const, backgroundColor: '#00000000' }
            : { backgroundColor: '#070708' })
        }),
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

  // Only https links and this computer's own dev servers (http://localhost:…) open, in
  // Forge's browser or the person's. A site in the preview (it sends itself as the
  // referrer) can't open them on its own.
  win.webContents.setWindowOpenHandler(({ url, referrer }) => {
    // A link in Forge's own page: the person picks Forge's browser or their own. In
    // development Forge's page is itself on localhost, so it's told apart by its address.
    const fromForge =
      !isLocalOrigin(referrer.url) || sameOrigin(referrer.url, win.webContents.getURL())
    if ((url.startsWith('https:') || isLocalOrigin(url)) && fromForge) openLink(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (event, url) => {
    if (url !== win.webContents.getURL()) event.preventDefault()
  })
  // Forge's own frames (the preview, a version) only ever show a local dev server, or a
  // YouTube or Vimeo player in the chat; the site inside may still embed whatever it
  // likes in its own frames.
  win.webContents.on('will-frame-navigate', (event) => {
    if (event.isMainFrame || event.frame?.parent !== win.webContents.mainFrame) return
    if (!isLocalOrigin(event.url) && event.url !== 'about:blank' && !isVideoEmbed(event.url))
      event.preventDefault()
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

/** Whether two addresses are on the same origin (false for anything unreadable). */
function sameOrigin(a: string, b: string): boolean {
  try {
    return new URL(a).origin === new URL(b).origin
  } catch {
    return false
  }
}
