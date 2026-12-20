import { join } from 'path'
import { ipcMain, session } from 'electron'
import { is } from '@electron-toolkit/utils'
import { EMBED_ORIGINS } from '@shared/video-embed'
import { withoutFrameBlock } from '../services/motion/frame-headers'
import { isAppFile } from './app-page'

export { isLocalOrigin } from '@shared/local-origin'

// What Forge's window and the sites inside it may do: the content policy, permissions,
// and which pages may call into the main process.

// Same policy as the <meta> tag in index.html. Sent as a header in production,
// where it also covers subframes. In dev the Vite server needs the looser meta tag.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  // Artifacts' image panel shows the project's images from its local frame server.
  // The AI's own images and videos come from forge-media: (agents/media/protocol.ts).
  "img-src 'self' data: http://127.0.0.1:* forge-media:",
  // Video links in the chat play in place (direct files, YouTube, Vimeo).
  // 'self': the What's new clips ship inside the app.
  "media-src 'self' http://127.0.0.1:* forge-media: https:",
  // The live preview is the user's site, served by a local dev server.
  `frame-src http://127.0.0.1:* http://localhost:* ${EMBED_ORIGINS.join(' ')}`,
  // Monaco runs its language services in web workers.
  "worker-src 'self' blob:",
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'"
].join('; ')

/** The built page window.ts loads (this file is bundled beside it, in out/main). */
export const APP_FILE = join(__dirname, '../renderer/index.html')

/** Forge's own page: its built index.html (no other local file), or the Vite server in dev. */
export function isAppPage(url: string | undefined): boolean {
  if (!url) return false
  const dev = is.dev ? process.env['ELECTRON_RENDERER_URL'] : undefined
  if (dev) return url.startsWith(new URL(dev).origin + '/')
  return isAppFile(url, APP_FILE)
}

// Forge's page may write to the clipboard (copy buttons) and read it (pasting in the
// editor). Nothing else, and nothing for sites in the preview: no camera, microphone,
// location, notifications or the like.
const APP_PERMISSIONS = new Set(['clipboard-sanitized-write', 'clipboard-read', 'fullscreen'])

/** Allows Forge's own page its few permissions, and sites in the preview none. */
export function limitPermissions(): void {
  const ses = session.defaultSession
  ses.setPermissionRequestHandler((_wc, permission, cb, details) => {
    const app = details.isMainFrame && isAppPage(details.requestingUrl)
    // Voice typing: the microphone only (never the camera), and only for Forge's own page.
    if (permission === 'media') {
      const types = 'mediaTypes' in details ? (details.mediaTypes ?? []) : []
      return cb(app && types.length > 0 && types.every((t) => t === 'audio'))
    }
    cb(app && APP_PERMISSIONS.has(permission))
  })
  ses.setPermissionCheckHandler(
    (_wc, permission, _origin, details) =>
      details.isMainFrame &&
      isAppPage(details.requestingUrl) &&
      (APP_PERMISSIONS.has(permission) ||
        // Chromium checks "media" first with no type, then per device: never the camera.
        (permission === 'media' && details.mediaType !== 'video'))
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
 * YouTube's player refuses to play without a Referer, and Forge's own page (a file in
 * production) sends none. Its embed requests say they come from YouTube itself.
 */
export function refererForVideoEmbeds(): void {
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: [`${EMBED_ORIGINS[0]}/embed/*`] },
    (details, callback) => {
      const headers = details.requestHeaders
      if (!headers['Referer']) headers['Referer'] = `${EMBED_ORIGINS[0]}/`
      callback({ requestHeaders: headers })
    }
  )
}

/**
 * Response headers Forge adjusts: its content policy on its own pages (production only; see
 * CSP), and the Motion editor allowed inside the Motion tab (see motion/frame-headers.ts).
 * A session has one such listener, so both live here.
 */
export function applyResponseHeaders(
  withContentPolicy: boolean,
  isMotionEditor: (url: string) => boolean
): void {
  // Forge's own pages only (loaded from the app's files). The site in the preview is
  // the person's own, served by its dev server: Forge's policy there blocked its inline
  // scripts and other sites' images, so pages flashed and then went blank.
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const headers = details.responseHeaders ?? {}
    callback({
      responseHeaders:
        withContentPolicy && details.url.startsWith('file:')
          ? { ...headers, 'Content-Security-Policy': [CSP] }
          : details.resourceType === 'subFrame' && isMotionEditor(details.url)
            ? withoutFrameBlock(headers)
            : headers
    })
  })
}
