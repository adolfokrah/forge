import { BrowserWindow, session } from 'electron'
import { lookup } from 'dns/promises'
import { isIP } from 'net'

// Takes a screenshot of a website in a hidden, sandboxed window with its own
// throwaway session, so the site can't touch Forge's storage or open anything.

const PARTITION = 'forge-capture'
let hardened = false

function captureSession(): Electron.Session {
  const ses = session.fromPartition(PARTITION)
  if (!hardened) {
    ses.on('will-download', (e) => e.preventDefault())
    ses.setPermissionRequestHandler((_wc, _perm, cb) => cb(false))
    ses.setPermissionCheckHandler(() => false)
    // A link to a page on the internet: nothing on this computer or the local network
    // (the person's router, a dev server, a cloud metadata address) is ever loaded.
    ses.webRequest.onBeforeRequest((details, cb) => {
      void reachesPrivate(details.url).then((blocked) => cb({ cancel: blocked }))
    })
    hardened = true
  }
  return ses
}

/** True for addresses on this computer or a private network. */
export function isPrivateAddress(ip: string): boolean {
  const v4 = ip.startsWith('::ffff:') ? ip.slice(7) : ip
  if (isIP(v4) === 4) {
    const [a, b] = v4.split('.').map(Number)
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    )
  }
  const v6 = ip.toLowerCase()
  return v6 === '::' || v6 === '::1' || /^f[cd]/.test(v6) || /^fe[89ab]/.test(v6) || /^ff/.test(v6)
}

/** Whether a URL points at (or its name resolves to) a private address. */
export async function reachesPrivate(url: string): Promise<boolean> {
  let host: string
  try {
    const u = new URL(url)
    // data:, blob: and the like stay inside the page.
    if (
      u.protocol !== 'http:' &&
      u.protocol !== 'https:' &&
      u.protocol !== 'ws:' &&
      u.protocol !== 'wss:'
    )
      return false
    host = u.hostname.replace(/^\[|\]$/g, '')
  } catch {
    return true
  }
  if (host === 'localhost' || host.endsWith('.localhost')) return true
  if (isIP(host)) return isPrivateAddress(host)
  try {
    const all = await lookup(host, { all: true })
    return all.some((a) => isPrivateAddress(a.address))
  } catch {
    return false // unknown names fail to load on their own
  }
}

export async function captureSite(url: string, timeoutMs = 20_000): Promise<Buffer> {
  if (!/^https?:\/\//i.test(url) || (await reachesPrivate(url)))
    throw new Error(
      'Forge only takes pictures of public websites, not addresses on this computer or network.'
    )
  const win = new BrowserWindow({
    show: false,
    width: 1440,
    height: 900,
    webPreferences: {
      session: captureSession(),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      offscreen: true
    }
  })
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', (e, next) => {
    if (!/^https?:\/\//.test(next)) e.preventDefault()
  })
  win.webContents.setAudioMuted(true)

  try {
    await Promise.race([
      win.loadURL(url),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), timeoutMs))
    ])
    // Give late-loading fonts and images a moment.
    await new Promise((r) => setTimeout(r, 1500))
    const image = await win.webContents.capturePage()
    return image.toPNG()
  } finally {
    win.destroy()
  }
}
