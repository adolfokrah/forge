// Renders a scene's finished state to one sharp image (2x), for the website.
// electron still.mjs <scene.html> <out.jpg> [width] [height]
import { app, BrowserWindow } from 'electron'
import { writeFileSync } from 'fs'
import { resolve } from 'path'
import { pathToFileURL } from 'url'

const args = process.argv.slice(process.argv.findIndex((a) => a.endsWith('still.mjs')) + 1)
const [scene, out, w = '1000', h = '800'] = args
const SCALE = 2

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, width: Number(w) * SCALE, height: Number(h) * SCALE, useContentSize: true, webPreferences: { offscreen: { deviceScaleFactor: SCALE } } })
  await win.loadURL(pathToFileURL(resolve(scene)).href)
  // Electron's shared profile can remember a zoom for file pages; a still is always at 100%.
  win.webContents.setZoomFactor(1)
  for (let i = 0; i < 600; i++) {
    if (await win.webContents.executeJavaScript('!!(window.__scene && window.__scene.done)').catch(() => false)) break
    await new Promise((r) => setTimeout(r, 50))
  }
  await new Promise((r) => setTimeout(r, 300))
  const img = await win.webContents.capturePage()
  writeFileSync(out, img.resize({ width: Number(w) * SCALE, quality: 'best' }).toJPEG(90))
  console.log(out, img.getSize())
  app.quit()
})
