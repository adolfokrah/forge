import { test } from '@playwright/test'
import { existsSync, mkdirSync, writeFileSync } from 'fs'
import { join, resolve } from 'path'
import { launch } from '../e2e/launch'
import { CASES } from './cases'

// The design board lives in the website project's .forge folder, which git ignores,
// so it is read from the main checkout. FORGE_FRAMES points elsewhere if needed.
const FRAMES =
  process.env.FORGE_FRAMES ??
  resolve(__dirname, '../../../../../forge/apps/website/.forge/artifacts/frames')
const OUT = resolve(__dirname, '../../test-results/reskin')
const SIZE = { width: 1440, height: 820 }

test.beforeAll(() => {
  if (!existsSync(FRAMES))
    throw new Error(`Design frames not found at ${FRAMES} (set FORGE_FRAMES)`)
  mkdirSync(OUT, { recursive: true })
})

for (const c of CASES) {
  test(c.name, async () => {
    const { app, win } = await launch()
    await app.evaluate(({ BrowserWindow }, size) => {
      BrowserWindow.getAllWindows()[0].setContentSize(size.width, size.height)
    }, SIZE)
    await c.reach(win, app)
    await win.waitForTimeout(500)
    await win.screenshot({ path: join(OUT, `${c.name}.app.png`) })

    // The frame, rendered in the same Electron at the same size.
    await win.goto('file://' + join(FRAMES, `${c.frame}.html`))
    await win.waitForLoadState('networkidle').catch(() => {})
    await win.screenshot({ path: join(OUT, `${c.name}.frame.png`) })
    await app.close()
  })
}

test.afterAll(() => {
  const rows = CASES.map(
    (c) =>
      `<h2>${c.name} <small>${c.frame}</small></h2><div class="r"><img src="${c.name}.frame.png"><img src="${c.name}.app.png"></div>`
  ).join('')
  writeFileSync(
    join(OUT, 'index.html'),
    `<!doctype html><meta charset="utf-8"><title>Reskin compare</title><style>body{background:#111;color:#ddd;font:14px system-ui;margin:16px}.r{display:grid;grid-template-columns:1fr 1fr;gap:8px}img{width:100%;border:1px solid #333}small{color:#888}</style><p>Left: design frame. Right: app.</p>${rows}`
  )
})
