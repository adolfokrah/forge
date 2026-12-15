import { expect, test } from '@playwright/test'
import { execFileSync } from 'child_process'
import { mkdirSync } from 'fs'
import { join } from 'path'
import { launch, openSettings, toHome } from './launch'
import { openChat, play, step } from '../reskin/cases/chat-driver'
import { toBoard } from '../reskin/cases/artifacts'
import { PANE_CODE } from '../reskin/cases/pane/code'
import { PANE_DOMAIN } from '../reskin/cases/pane/domain'
import { PANE_ANALYTICS } from '../reskin/cases/pane/analytics'

// The reskin's own behaviour, beyond its looks (tests/reskin compares those with the frames).

test('a chat video opens large in Forge’s viewer from the same second', async () => {
  test.skip(!hasFfmpeg(), 'needs ffmpeg to make a video')
  const { app, win } = await launch()
  const ids = await openChat(win, app, [])
  mkdirSync(join(ids.dir, 'public', 'media'), { recursive: true })
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'lavfi',
    '-i',
    'testsrc=duration=10:size=640x360:rate=25',
    '-pix_fmt',
    'yuv420p',
    join(ids.dir, 'public', 'media', 'oven.mp4')
  ])
  await win.getByTestId('chat-input').fill('video please')
  await win.getByTestId('chat-input').press('Enter')
  await play(app, ids, [
    { type: 'step-start', step: step('Made a video') },
    { type: 'media', media: { path: 'public/media/oven.mp4', kind: 'video' } },
    { type: 'done', ok: true, message: null }
  ])
  const inline = win.getByTestId('chat-log').getByRole('group', { name: 'Video' })
  await inline.getByRole('button', { name: 'Play' }).click()
  await win.waitForTimeout(1500)
  await inline.hover()
  await inline.getByRole('button', { name: 'Open large' }).click()
  const dialog = win.getByRole('dialog')
  await expect(dialog.getByText('oven.mp4')).toBeVisible()
  await win.waitForTimeout(800)
  const v = await dialog
    .locator('video')
    .evaluate((el: HTMLVideoElement) => ({ t: el.currentTime, paused: el.paused }))
  expect(v.t).toBeGreaterThan(1)
  expect(v.paused).toBe(false)
  await win.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await app.close()
})

test('the board: Z held is the zoom tool, the frame bar sits above the frame', async () => {
  const { app, win } = await launch()
  await toHome(win)
  await toBoard(win, app)
  // A small window, as on CI: the bar still fits the board.
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(1100, 760))
  await win.waitForTimeout(500)
  // The selected frame (toBoard picks the first): its bar is above it, inside the board.
  const board = (await win.getByTestId('board').boundingBox())!
  const bar = (await win.getByTestId('selection-bar').boundingBox())!
  const head = (await win.locator('[data-testid="frame-head"]').first().boundingBox())!
  expect(bar.y + bar.height).toBeLessThanOrEqual(head.y + 1)
  expect(bar.x).toBeGreaterThanOrEqual(board.x)
  expect(bar.x + bar.width).toBeLessThanOrEqual(board.x + board.width)
  // Z alone doesn't zoom; held, a click on the board zooms in there.
  const zoom = win.getByTestId('dock').getByRole('button', { name: 'Fit everything' })
  const before = await zoom.textContent()
  await win.keyboard.down('z')
  await expect(win.getByTestId('board')).toHaveCSS('cursor', 'zoom-in')
  await win.mouse.click(board.x + 40, board.y + board.height - 120)
  await win.keyboard.up('z')
  await expect(zoom).not.toHaveText(before!)
  await expect(win.getByTestId('board')).not.toHaveCSS('cursor', 'zoom-in')
  await app.close()
})

test('the Code tab: VS Code’s file icons, and a changed file’s letter', async () => {
  const { app, win } = await launch()
  await toHome(win)
  await PANE_CODE[0].reach(win, app)
  const row = win.getByRole('button', { name: 'index.tsx' }).first()
  await expect(row.locator('img[src*="react_ts"]')).toBeVisible()
  await expect(row.getByText('M', { exact: true })).toBeVisible()
  await app.close()
})

test('dialogs never scroll sideways (own domain, with its long records)', async () => {
  const { app, win } = await launch()
  await toHome(win)
  await PANE_DOMAIN[0].reach(win, app)
  const d = await win
    .getByRole('dialog')
    .evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth }))
  expect(d.sw).toBeLessThanOrEqual(d.cw)
  await app.close()
})

test('analytics has its world map back', async () => {
  const { app, win } = await launch()
  await toHome(win)
  await PANE_ANALYTICS[0].reach(win, app)
  await expect(win.getByText('Where visitors come from')).toBeVisible()
  await expect(win.locator('svg path').first()).toBeVisible()
  await win.getByRole('radio', { name: 'Cities' }).click()
  await expect(win.getByText('Top cities')).toBeVisible()
  await app.close()
})

test('Settings: centred, and switches sit inside their track', async () => {
  const { app, win } = await launch()
  await toHome(win)
  await openSettings(win)
  await win.keyboard.press('Escape')
  await win.getByText('Privacy', { exact: true }).first().click()
  const sw = win.getByRole('switch').first()
  for (let i = 0; i < 2; i++) {
    const r = await sw.evaluate((el) => {
      const t = el.querySelector('[data-slot=switch-thumb]')!.getBoundingClientRect()
      const b = el.getBoundingClientRect()
      return { l: t.left - b.left, r: b.right - t.right }
    })
    expect(Math.min(r.l, r.r)).toBeGreaterThanOrEqual(1)
    await sw.click()
  }
  await app.close()
})

function hasFfmpeg(): boolean {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}
