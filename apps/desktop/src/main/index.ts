import { app, shell, BrowserWindow, ipcMain, session } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { registerAppHandlers } from './ipc/app-handlers'
import { registerAgentHandlers } from './ipc/agent-handlers'
import { registerProjectHandlers } from './ipc/project-handlers'
import { registerChatHandlers } from './ipc/chat-handlers'
import { registerFileHandlers } from './ipc/file-handlers'
import { registerHistoryHandlers } from './ipc/history-handlers'
import { registerArtifactsHandlers } from './ipc/artifacts-handlers'
import { unwatchArtifacts } from './services/artifacts/artifacts'
import { stopArtifactsServer } from './services/artifacts/server'
import { registerSettingsHandlers } from './ipc/settings-handlers'
import { registerSetupHandlers } from './ipc/setup-handlers'
import { registerGitHubHandlers } from './ipc/github-handlers'
import { registerConnectorHandlers } from './ipc/connector-handlers'
import { registerHostingHandlers } from './ipc/hosting-handlers'
import { openDb, closeDb } from './lib/db'
import { dbFile } from './services/projects/paths'
import { unwatchAll } from './services/files/files'
import { cleanupVersionPreviews } from './services/preview/version-preview'
import { cleanupMcpConfigs } from './services/agents/mcp-config'
import { cleanupProjectSkills } from './services/agents/project-skills'
import { removeOldAgents } from './services/agents/managed'
import { stopAllPreviews } from './services/preview/dev-server'
import { stopLeftovers } from './services/preview/leftovers'
import { startUpdates } from './services/updates/updater'
import { startHeartbeat } from './services/usage/heartbeat'
import { cancelAll } from './services/agents/runner'
import { e2eHome } from './lib/e2e'
import { setMainWindow } from './lib/main-window'
import { seedForE2E } from './services/projects/e2e-seed'

// End-to-end tests keep Electron's own data (local storage, caches) in their temp folder too.
const testHome = e2eHome()
if (testHome) app.setPath('userData', join(testHome, 'user-data'))

// Same policy as the <meta> tag in index.html. Sent as a header in production,
// where it also covers subframes. In dev the Vite server needs the looser meta tag.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  // Artifacts' image panel shows the project's images from its local frame server.
  "img-src 'self' data: http://127.0.0.1:*",
  'media-src http://127.0.0.1:*',
  // The live preview is the user's site, served by a local dev server.
  'frame-src http://127.0.0.1:* http://localhost:*',
  // Monaco runs its language services in web workers.
  "worker-src 'self' blob:",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'"
].join('; ')

/** A page served by a dev server on this computer (the live preview and versions). */
function isLocalOrigin(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === 'localhost')
  } catch {
    return false
  }
}

/** Forge's own page: the built files, or the Vite server in dev. */
function isAppPage(url: string | undefined): boolean {
  if (!url) return false
  const dev = is.dev ? process.env['ELECTRON_RENDERER_URL'] : undefined
  if (dev) return url.startsWith(new URL(dev).origin + '/')
  return url.startsWith('file://')
}

// Forge's page may write to the clipboard (copy buttons) and read it (pasting in the
// editor). Nothing else, and nothing for sites in the preview: no camera, microphone,
// location, notifications or the like.
const APP_PERMISSIONS = new Set(['clipboard-sanitized-write', 'clipboard-read', 'fullscreen'])

function limitPermissions(): void {
  const ses = session.defaultSession
  ses.setPermissionRequestHandler((_wc, permission, cb, details) =>
    cb(details.isMainFrame && isAppPage(details.requestingUrl) && APP_PERMISSIONS.has(permission))
  )
  ses.setPermissionCheckHandler(
    (_wc, permission, _origin, details) =>
      details.isMainFrame && isAppPage(details.requestingUrl) && APP_PERMISSIONS.has(permission)
  )
}

function createWindow(): void {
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
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (event, url) => {
    if (url !== win.webContents.getURL()) event.preventDefault()
  })
  // Forge's own frames (the preview, a version) only ever show a local dev server; the
  // site inside may still embed whatever it likes in its own frames.
  win.webContents.on('will-frame-navigate', (event) => {
    if (event.isMainFrame || event.frame?.parent !== win.webContents.mainFrame) return
    if (!isLocalOrigin(event.url) && event.url !== 'about:blank') event.preventDefault()
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

/** Only Forge's own page may call into the main process, never a frame inside it. */
function onlyFromApp(): void {
  const handle = ipcMain.handle.bind(ipcMain)
  ipcMain.handle = (channel, listener) =>
    handle(channel, (e, ...args) => {
      const frame = e.senderFrame
      if (!frame || frame !== e.sender.mainFrame || !isAppPage(frame.url))
        throw new Error('Not allowed.')
      return listener(e, ...args)
    })
}

function registerHandlers(): void {
  onlyFromApp()
  registerAppHandlers()
  registerAgentHandlers()
  registerProjectHandlers()
  registerChatHandlers()
  registerFileHandlers()
  registerHistoryHandlers()
  registerArtifactsHandlers()
  registerSettingsHandlers()
  registerSetupHandlers()
  registerGitHubHandlers()
  registerConnectorHandlers()
  registerHostingHandlers()
}

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.forge.app')
  // Previews left running by a Forge that was force-quit would block new ones.
  stopLeftovers()
  // Packaged builds take the icon from the bundle; this covers `pnpm dev` too.
  if (process.platform === 'darwin') app.dock?.setIcon(icon)

  if (!is.dev) {
    // Forge's own pages only (loaded from the app's files). The site in the preview is
    // the person's own, served by its dev server: Forge's policy there blocked its inline
    // scripts and other sites' images, so pages flashed and then went blank.
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      callback({
        responseHeaders: details.url.startsWith('file:')
          ? { ...details.responseHeaders, 'Content-Security-Policy': [CSP] }
          : details.responseHeaders
      })
    })
  }

  // F12 opens DevTools in dev; Cmd+R reload is blocked in production.
  app.on('browser-window-created', (_, window) => optimizer.watchWindowShortcuts(window))

  limitPermissions()
  openDb(dbFile())
  void cleanupVersionPreviews()
  void cleanupMcpConfigs()
  void cleanupProjectSkills()
  // Forge's copies of older pinned Claude Code / Codex versions, and half-finished downloads.
  void removeOldAgents()
  registerHandlers()
  if (testHome) await seedForE2E()
  createWindow()
  startUpdates()
  startHeartbeat()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Never leave preview servers or agents running after Forge quits.
app.on('before-quit', () => {
  cancelAll()
  stopAllPreviews()
  unwatchAll()
  unwatchArtifacts()
  void stopArtifactsServer()
  closeDb()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
