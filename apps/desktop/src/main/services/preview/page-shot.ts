import { BrowserWindow } from 'electron'

// A picture of one page of the running site, for the "See it in the Preview" card in
// the chat. The page loads in a hidden window (no Forge access, can't leave the site
// or open windows) at desktop size, and the top of it is captured.

const W = 1280
const H = 800
let queue: Promise<unknown> = Promise.resolve()

/** The top of `path` on the running site, as a small JPEG data URL. One at a time. */
export function pageShot(siteUrl: string, path: string): Promise<string> {
  const run = queue.then(() => shoot(siteUrl, path))
  queue = run.catch(() => undefined)
  return run
}

async function shoot(siteUrl: string, path: string): Promise<string> {
  const site = new URL(siteUrl)
  const url = new URL(path, site)
  if (url.origin !== site.origin) throw new Error('That page is not on this site.')
  const win = new BrowserWindow({
    show: false,
    width: W,
    height: H,
    paintWhenInitiallyHidden: true,
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      offscreen: true
    }
  })
  try {
    const wc = win.webContents
    wc.setWindowOpenHandler(() => ({ action: 'deny' }))
    wc.on('will-navigate', (e, to) => {
      if (new URL(to).origin !== site.origin) e.preventDefault()
    })
    wc.setAudioMuted(true)
    await Promise.race([
      win.loadURL(url.toString()),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('The page took too long.')), 15_000)
      )
    ])
    // Fonts, images and first animations settle.
    await new Promise((r) => setTimeout(r, 1200))
    const img = await wc.capturePage({ x: 0, y: 0, width: W, height: H })
    return `data:image/jpeg;base64,${img.resize({ width: 640 }).toJPEG(80).toString('base64')}`
  } finally {
    win.destroy()
  }
}
