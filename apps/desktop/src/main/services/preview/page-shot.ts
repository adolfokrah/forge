import { app, BrowserWindow } from 'electron'
import { mkdir, readFile, writeFile } from 'fs/promises'
import { join } from 'path'

// A picture of one page of the running site (or one section of it, /#pricing), for the
// card the chat shows after a build.
// It's taken once, when the card first shows, and saved: the card keeps showing the page
// as it was built, not as the site is now. The page loads in a hidden window (no Forge
// access, can't leave the site or open windows) at desktop size and its top is captured.

/**
 * Page script: scrolls the section `id` to near the top, with a little of what's above it
 * showing (no smooth scrolling). True when the section is on the page.
 */
export const scrollToSection = (id: string): string =>
  `(() => { const el = document.getElementById(${JSON.stringify(id)}); if (!el) return false; document.documentElement.style.scrollBehavior = 'auto'; el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -64); return true })()`

const W = 1280
const H = 800
let queue: Promise<unknown> = Promise.resolve()

const shotFile = (key: string): string => join(app.getPath('userData'), 'page-shots', `${key}.jpg`)
const asUrl = (jpeg: Buffer): string => `data:image/jpeg;base64,${jpeg.toString('base64')}`

/** The saved picture for this card, if it has one. */
export async function savedShot(key: string): Promise<string | null> {
  const jpeg = await readFile(shotFile(key)).catch(() => null)
  return jpeg ? asUrl(jpeg) : null
}

/**
 * The card's picture: the saved one, or the top of `path` on the running site now
 * (then saved under `key`). One at a time.
 */
export function pageShot(siteUrl: string, path: string, key: string): Promise<string> {
  const run = queue.then(async () => {
    const saved = await savedShot(key)
    if (saved) return saved
    const jpeg = await shoot(siteUrl, path)
    await mkdir(join(app.getPath('userData'), 'page-shots'), { recursive: true })
    await writeFile(shotFile(key), jpeg)
    return asUrl(jpeg)
  })
  queue = run.catch(() => undefined)
  return run
}

async function shoot(siteUrl: string, path: string): Promise<Buffer> {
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
    // No scrollbars in the picture.
    await wc
      .insertCSS('html{scrollbar-width:none}::-webkit-scrollbar{display:none}')
      .catch(() => undefined)
    // Fonts, images and first animations settle.
    await new Promise((r) => setTimeout(r, 1200))
    // A section (/#pricing): scrolled into view, and its scroll-in animations settle.
    // Not on the page: the top of the page.
    const section = decodeURIComponent(url.hash.slice(1))
    if (section && (await wc.executeJavaScript(scrollToSection(section)).catch(() => false)))
      await new Promise((r) => setTimeout(r, 900))
    const img = await wc.capturePage({ x: 0, y: 0, width: W, height: H })
    return img.resize({ width: 960 }).toJPEG(82)
  } finally {
    win.destroy()
  }
}
