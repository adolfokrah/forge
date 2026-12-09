import { BrowserWindow, session } from 'electron'

// Takes a screenshot of a website in a hidden, sandboxed window with its own
// throwaway session, so the site can't touch Forge's storage or open anything.

const PARTITION = 'forge-capture'
let hardened = false

function captureSession(): Electron.Session {
  const ses = session.fromPartition(PARTITION)
  if (!hardened) {
    ses.on('will-download', (e) => e.preventDefault())
    ses.setPermissionRequestHandler((_wc, _perm, cb) => cb(false))
    hardened = true
  }
  return ses
}

export async function captureSite(url: string, timeoutMs = 20_000): Promise<Buffer> {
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
