import { ipcMain, session } from 'electron'
import { is } from '@electron-toolkit/utils'
import { getMainWindow } from '../lib/main-window'
import { withoutFrameBlock } from './frame-headers'

// What Forge's window and the sites inside it may do: the content policy, permissions,
// and which pages may call into the main process.

// Same policy as the <meta> tag in index.html. Sent as a header in production,
// where it also covers subframes. In dev the Vite server needs the looser meta tag.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  // Artifacts' image panel shows the project's images from its local frame server.
  "img-src 'self' data: http://127.0.0.1:*",
  'media-src http://127.0.0.1:*',
  // The live preview is the user's site, served by a local dev server; it may also go to
  // https pages (a checkout). window.ts lets only the preview frame do that.
  'frame-src http://127.0.0.1:* http://localhost:* https:',
  // Monaco runs its language services in web workers.
  "worker-src 'self' blob:",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'"
].join('; ')

/** A page served by a dev server on this computer (the live preview and versions). */
export function isLocalOrigin(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === 'localhost')
  } catch {
    return false
  }
}

/** Forge's own page: the built files, or the Vite server in dev. */
export function isAppPage(url: string | undefined): boolean {
  if (!url) return false
  const dev = is.dev ? process.env['ELECTRON_RENDERER_URL'] : undefined
  if (dev) return url.startsWith(new URL(dev).origin + '/')
  return url.startsWith('file://')
}

// Forge's page may write to the clipboard (copy buttons) and read it (pasting in the
// editor). Nothing else, and nothing for sites in the preview: no camera, microphone,
// location, notifications or the like.
const APP_PERMISSIONS = new Set(['clipboard-sanitized-write', 'clipboard-read', 'fullscreen'])

/** Allows Forge's own page its few permissions, and sites in the preview none. */
export function limitPermissions(): void {
  const ses = session.defaultSession
  ses.setPermissionRequestHandler((_wc, permission, cb, details) =>
    cb(details.isMainFrame && isAppPage(details.requestingUrl) && APP_PERMISSIONS.has(permission))
  )
  ses.setPermissionCheckHandler(
    (_wc, permission, _origin, details) =>
      details.isMainFrame && isAppPage(details.requestingUrl) && APP_PERMISSIONS.has(permission)
  )
}

/** Only Forge's own page may call into the main process, never a frame inside it. */
export function onlyFromApp(): void {
  const handle = ipcMain.handle.bind(ipcMain)
  ipcMain.handle = (channel, listener) =>
    handle(channel, (e, ...args) => {
      const frame = e.senderFrame
      if (!frame || frame !== e.sender.mainFrame || !isAppPage(frame.url))
        throw new Error('Not allowed.')
      return listener(e, ...args)
    })
}

/**
 * Response headers for Forge's window: its content policy on its own pages (production
 * only; see CSP), and pages loading in its frames (a checkout in the preview) without
 * their "never show me in a frame" rules (frame-headers.ts).
 */
export function applyResponseHeaders(withPolicy: boolean): void {
  // Forge's own pages only (loaded from the app's files). The site in the preview is
  // the person's own, served by its dev server: Forge's policy there blocked its inline
  // scripts and other sites' images, so pages flashed and then went blank.
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const headers = details.responseHeaders ?? {}
    if (withPolicy && details.url.startsWith('file:'))
      return callback({ responseHeaders: { ...headers, 'Content-Security-Policy': [CSP] } })
    const inForge = details.webContentsId === getMainWindow()?.webContents.id
    callback({
      responseHeaders:
        inForge && details.resourceType === 'subFrame' ? withoutFrameBlock(headers) : headers
    })
  })
}
