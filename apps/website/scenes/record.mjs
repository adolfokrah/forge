// Records a scene (an HTML page that sets window.__scene.done) to PNG frames.
// Run with Electron: electron record.mjs <scene.html> <out-dir> [width] [height]
import { app, BrowserWindow } from 'electron'
import { mkdirSync, writeFileSync } from 'fs'
import { resolve } from 'path'
import { pathToFileURL } from 'url'

const [scene, out, w = '1440', h = '900'] = process.argv.slice(-4).filter((a) => !a.endsWith('record.mjs'))
const FPS = 30

app.disableHardwareAcceleration()
app.whenReady().then(async () => {
  mkdirSync(out, { recursive: true })
  const win = new BrowserWindow({
    show: false,
    width: Number(w),
    height: Number(h),
    useContentSize: true,
    webPreferences: { offscreen: true, backgroundThrottling: false }
  })
  win.webContents.setFrameRate(FPS)
  let latest = null
  win.webContents.on('paint', (_e, _dirty, image) => (latest = image))
  // A scene can carry a #part (the desktop app's tour clips: index.html#record-tour/chat).
  const [file, part] = scene.split('#')
  await win.loadURL(pathToFileURL(resolve(file)).href + (part ? `#${part}` : ''))

  // Wait until the scene has drawn its first real frame.
  for (let i = 0; i < 200; i++) {
    if (await win.webContents.executeJavaScript('!!(window.__scene && window.__scene.ready)').catch(() => false)) break
    await new Promise((r) => setTimeout(r, 50))
  }
  await new Promise((r) => setTimeout(r, 150))
  let n = 0
  const started = Date.now()
  const timer = setInterval(async () => {
    if (latest) writeFileSync(`${out}/f${String(n++).padStart(5, '0')}.jpg`, latest.toJPEG(93))
    if (n % 15) return
    const done = await win.webContents.executeJavaScript('window.__scene && window.__scene.done').catch(() => false)
    if (done || Date.now() - started > 150_000) {
      clearInterval(timer)
      console.log(`frames ${n} seconds ${((Date.now() - started) / 1000).toFixed(1)}`)
      app.quit()
    }
  }, 1000 / FPS)
})
