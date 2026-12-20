import { expect, test, type ElectronApplication, type Locator, type Page } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'fs/promises'
import { join } from 'path'
import { launch, openSample, openToolTab, sampleDir } from './launch'

// The Artifacts board: Forge's own pages, moving frames between pages (Move to, cut and
// paste), deleting a page, Tidy up, layouts the AI asks for, syncing the style and
// components with the site, and component sheets (no Build).

type Entry = { x: number; y: number; page?: string; notes: unknown[]; build: null }

const frameHtml = (name: string, extra = ''): string =>
  `<!-- frame name="${name}" size="desktop" group="${name}"${extra} -->\n<!doctype html><html><body><h1>${name}</h1></body></html>\n`

/** A board with two of the person's pages ("Ideas" with three frames, "Later" empty) and one component. */
async function seed(home: string): Promise<string> {
  const root = join(sampleDir(home), '.forge/artifacts')
  await mkdir(join(root, 'frames'), { recursive: true })
  await mkdir(join(root, 'components'), { recursive: true })
  for (const n of ['alpha', 'bravo', 'charlie'])
    await writeFile(join(root, 'frames', `${n}.html`), frameHtml(n[0].toUpperCase() + n.slice(1)))
  await writeFile(
    join(root, 'components', 'button.html'),
    '<!-- component name="Button" kind="primitive" defaults="label=Buy" -->\n<template variant="primary"><a class="btn">{label}</a></template>\n'
  )
  await writeFile(
    join(root, 'pages.json'),
    JSON.stringify({
      pages: [
        { id: 'page-1', name: 'Ideas' },
        { id: 'later', name: 'Later' }
      ]
    })
  )
  const at = (x: number, y: number): Entry => ({ x, y, page: 'page-1', notes: [], build: null })
  await writeFile(
    join(root, 'board.json'),
    JSON.stringify({ frames: { alpha: at(0, 0), bravo: at(1400, 0), charlie: at(5000, 3000) } })
  )
  return root
}

async function openBoard(): Promise<{
  app: ElectronApplication
  win: Page
  root: string
}> {
  const { app, win, home } = await launch()
  const root = await seed(home)
  await openSample(win)
  await openToolTab(win, 'Design')
  await expect(win.locator('[data-frame-id="alpha"]')).toBeVisible({ timeout: 15_000 })
  // TEMP-DEBUG
  console.log(
    'DEBUG-GEOM',
    JSON.stringify(
      await win.evaluate(() => {
        const r = (el: Element | null): unknown => (el ? el.getBoundingClientRect().toJSON() : null)
        return {
          win: [window.innerWidth, window.innerHeight],
          chat: r(document.querySelector('[data-testid="chat"]')),
          alpha: r(document.querySelector('[data-frame-id="alpha"]')),
          head: r(document.querySelector('[data-frame-id="alpha"] [data-testid="frame-head"]'))
        }
      })
    )
  )
  return { app, win, root }
}

const boardOf = async (root: string): Promise<Record<string, Entry>> =>
  JSON.parse(await readFile(join(root, 'board.json'), 'utf-8')).frames
const pageOf = async (root: string, id: string): Promise<string | undefined> =>
  (await boardOf(root))[id]?.page
const frame = (win: Page, id: string): Locator => win.locator(`[data-frame-id="${id}"]`)
const head = (win: Page, id: string): Locator => frame(win, id).getByTestId('frame-head')
/** The page picker's list, opened if it isn't. */
async function picker(win: Page): Promise<Locator> {
  const list = win.getByRole('listbox')
  // Open by the button's state, not the list's: a closing list is still on screen a moment.
  const button = win.getByTestId('page-picker')
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click()
  await expect(list).toBeVisible()
  return list
}
/** A page's row in the page picker (opening the picker). */
async function pageRow(win: Page, id: string): Promise<Locator> {
  return (await picker(win)).locator(`[data-page-id="${id}"]`)
}
/** Shows a page, from the page picker. */
async function showPage(win: Page, id: string): Promise<void> {
  await (await pageRow(win, id)).click()
}
/** The selected frame's ⋯ in the selection bar, opened. */
async function moreActions(win: Page): Promise<void> {
  await win.getByTestId('selection-bar').getByTitle('More actions').click()
}
/** A button in the dock. */
const dockButton = (win: Page, name: string | RegExp): Locator =>
  win.getByTestId('dock').getByRole('button', { name })

test('Forge’s own pages: Components is listed apart with its grid icon, is fixed, and holds the sheets', async () => {
  const { app, win } = await openBoard()
  const list = await picker(win)
  // Under Forge's pages, with the design's grid icon (faint, like every row's icon).
  const forge = list.getByRole('group', { name: 'Forge’s pages' })
  const components = forge.locator('[data-page-id="components"]')
  await expect(components).toBeVisible()
  // The faint grid icon: the theme's --text-faint, whatever its value.
  const faint = await win.evaluate(() => {
    const probe = document.createElement('span')
    probe.style.color = 'var(--text-faint)'
    document.body.appendChild(probe)
    const c = getComputedStyle(probe).color
    probe.remove()
    return c
  })
  await expect(components.locator('svg').first()).toHaveCSS('color', faint)
  // Not renamable: its menu only offers Delete.
  await components.click({ button: 'right' })
  await expect(win.getByRole('menuitem', { name: 'Rename' })).toHaveCount(0)
  await expect(win.getByRole('menuitem', { name: 'Delete page' })).toBeVisible()
  await win.keyboard.press('Escape')
  // Its sheets: with a dashed purple outline.
  await components.click()
  const sheet = frame(win, 'cmp-button')
  await expect(sheet).toHaveAttribute('data-kind', 'component')
  const body = sheet.getByTestId('frame-body')
  await expect(body).toHaveCSS('outline-style', 'dashed')
  await expect(body).toHaveCSS('outline-color', 'rgb(151, 71, 255)')
  // A page behind it (the site's own colour comes from style.css), never see-through.
  await expect(body).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  // The board's own frames never landed there.
  await expect(win.locator('[data-frame-id="alpha"]')).toHaveCount(0)
  await app.close()
})

test('a component sheet has no Build; a sketch does', async () => {
  const { app, win } = await openBoard()
  await head(win, 'alpha').click()
  await expect(
    win.getByTestId('selection-bar').getByRole('button', { name: /Build this/ })
  ).toBeVisible()
  await showPage(win, 'components')
  await head(win, 'cmp-button').click()
  await expect(win.getByRole('button', { name: /Build this/ })).toHaveCount(0)
  await moreActions(win)
  await win.getByRole('menuitem', { name: 'Details' }).click()
  await expect(win.getByText('use the Components button at the top of the board')).toBeVisible()
  await app.close()
})

test('the selected frame steps through its versions on the board, without making new ones', async () => {
  const { app, win, root } = await openBoard()
  // An older version of Alpha, from before the AI's last reply.
  await mkdir(join(root, 'history/alpha'), { recursive: true })
  await writeFile(
    join(root, 'history/alpha/1000.html'),
    frameHtml('Alpha', '').replace('<h1>Alpha</h1>', '<h1>Old Alpha</h1>')
  )
  await head(win, 'alpha').click()
  const step = win.getByTestId('version-step')
  await expect(step).toContainText('V2/2')
  await step.getByTitle('Older version').click()
  await expect(step).toContainText('V1/2')
  await expect.poll(() => readFile(join(root, 'frames/alpha.html'), 'utf-8')).toContain('Old Alpha')
  await step.getByTitle('Newer version').click()
  await expect(step).toContainText('V2/2')
  await app.close()
})

test('Move to takes several selected frames to another page, keeping their layout', async () => {
  const { app, win, root } = await openBoard()
  await head(win, 'alpha').click()
  await head(win, 'bravo').click({ modifiers: ['Shift'] })
  const before = await boardOf(root)
  await win
    .getByTestId('selection-bar')
    .getByRole('button', { name: /Move to/ })
    .click()
  await win.getByTestId('move-to').getByRole('menuitem', { name: 'Later' }).click()
  await expect.poll(() => pageOf(root, 'alpha')).toBe('later')
  expect(await pageOf(root, 'bravo')).toBe('later')
  const after = await boardOf(root)
  expect(after.bravo.x - after.alpha.x).toBe(before.bravo.x - before.alpha.x)
  // Forge's pages aren't offered.
  await showPage(win, 'page-1')
  await head(win, 'charlie').click()
  await moreActions(win)
  await win.getByRole('menuitem', { name: 'Move to' }).click()
  const options = await win.getByTestId('move-to').getByRole('menuitem').allInnerTexts()
  expect(options.map((o) => o.trim())).toEqual(['Later', 'New page'])
  await app.close()
})

test('Move to → New page makes a page and moves the frame there', async () => {
  const { app, win, root } = await openBoard()
  await head(win, 'charlie').click()
  await moreActions(win)
  await win.getByRole('menuitem', { name: 'Move to' }).click()
  // Chosen with the keyboard: the submenu may still be sliding in, which a click can miss.
  const newPage = win.getByTestId('move-to').getByRole('menuitem', { name: 'New page' })
  await expect(newPage).toBeVisible()
  await newPage.focus()
  await win.keyboard.press('Enter')
  await expect.poll(async () => (await pageOf(root, 'charlie')) ?? '').toMatch(/^page-3/)
  await app.close()
})

test('cut and paste moves frames to the page you paste on', async () => {
  const { app, win, root } = await openBoard()
  await head(win, 'charlie').click()
  await win.keyboard.press('ControlOrMeta+x')
  await expect(win.getByText(/Cut a frame/)).toBeVisible()
  await showPage(win, 'later')
  await win.keyboard.press('ControlOrMeta+v')
  await expect.poll(() => pageOf(root, 'charlie')).toBe('later')
  await expect(frame(win, 'charlie')).toBeVisible()
  // Pasting on Components is refused.
  await head(win, 'charlie').click()
  await win.keyboard.press('ControlOrMeta+x')
  await showPage(win, 'components')
  await win.keyboard.press('ControlOrMeta+v')
  await expect(win.getByText('Frames can’t go on this page')).toBeVisible()
  expect(await pageOf(root, 'charlie')).toBe('later')
  await app.close()
})

test('deleting a page with frames asks first; an empty page goes at once', async () => {
  const { app, win } = await openBoard()
  // With frames: the dialog, on the first click.
  await (await pageRow(win, 'page-1')).click({ button: 'right' })
  await win.getByRole('menuitem', { name: 'Delete page' }).click()
  const dialog = win.getByRole('alertdialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Delete “Ideas”?')
  await expect(dialog).toContainText('This page has 3 frames. They’re deleted with it.')
  // Centred, not off to the side, once it has opened.
  const box = (await dialog.boundingBox())!
  const view =
    win.viewportSize() ?? (await win.evaluate(() => ({ width: innerWidth, height: innerHeight })))
  await expect
    .poll(async () => {
      const b = (await dialog.boundingBox())!
      return Math.abs(b.x + b.width / 2 - view.width / 2)
    })
    .toBeLessThan(2)
  expect(box.width).toBeGreaterThan(200)
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(await pageRow(win, 'page-1')).toBeVisible()
  // Escape closes it too.
  await (await pageRow(win, 'page-1')).click({ button: 'right' })
  await win.getByRole('menuitem', { name: 'Delete page' }).click()
  await win.keyboard.press('Escape')
  await expect(win.getByRole('alertdialog')).toHaveCount(0)
  // Empty: no dialog.
  await (await pageRow(win, 'later')).click({ button: 'right' })
  await win.getByRole('menuitem', { name: 'Delete page' }).click()
  await expect(win.getByRole('alertdialog')).toHaveCount(0)
  await expect(await pageRow(win, 'later')).toHaveCount(0)
  // With frames, confirmed: the page and its frames go, and Undo is offered. A new page
  // first, since the last page of the person's own can't be deleted.
  await (await picker(win)).getByRole('option', { name: 'New page' }).click()
  await expect(win.getByTestId('page-row')).toHaveCount(3)
  await win.keyboard.press('Enter')
  await (await pageRow(win, 'page-1')).click({ button: 'right' })
  await win.getByRole('menuitem', { name: 'Delete page' }).click()
  await win.getByRole('alertdialog').getByRole('button', { name: 'Delete page' }).click()
  await expect(await pageRow(win, 'page-1')).toHaveCount(0)
  await expect(win.getByText(/Deleted “Ideas” and its 3 frames/)).toBeVisible()
  // Now the only page of the person's own: Delete isn't offered.
  const last = (await picker(win)).locator(
    '[data-testid="page-row"]:not([data-page-id="site-style"]):not([data-page-id="components"])'
  )
  await expect(last).toHaveCount(1)
  await last.click({ button: 'right' })
  await expect(win.getByRole('menuitem', { name: 'Delete page' })).toHaveCount(0)
  await app.close()
})

test('Tidy up lays the page out in rows, and Undo puts it back', async () => {
  const { app, win, root } = await openBoard()
  const before = await boardOf(root)
  await dockButton(win, 'Tidy up this page').click()
  await expect(win.getByText('Tidied this page')).toBeVisible()
  await expect.poll(async () => (await boardOf(root)).charlie.x).not.toBe(before.charlie.x)
  const tidy = await boardOf(root)
  // One row per group, each starting at the left edge.
  expect([tidy.alpha.x, tidy.bravo.x, tidy.charlie.x]).toEqual([0, 0, 0])
  expect(tidy.alpha.y).toBeLessThan(tidy.bravo.y)
  expect(tidy.bravo.y).toBeLessThan(tidy.charlie.y)
  await win.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(async () => (await boardOf(root)).charlie.x).toBe(before.charlie.x)
  await expect.poll(async () => (await boardOf(root)).charlie.y).toBe(before.charlie.y)
  // Not offered on Components, whose sheets keep their grid.
  await showPage(win, 'components')
  await expect(dockButton(win, 'Images')).toBeVisible()
  await expect(dockButton(win, 'Tidy up this page')).toHaveCount(0)
  await app.close()
})

test('a layout the AI writes is applied to the board and removed', async () => {
  const { app, win, root } = await openBoard()
  await mkdir(join(root, 'arrange'), { recursive: true })
  await writeFile(
    join(root, 'arrange', 'layout.json'),
    JSON.stringify({ frames: { charlie: { x: 10, y: 20, page: 'Later' } } })
  )
  await expect.poll(() => pageOf(root, 'charlie'), { timeout: 10_000 }).toBe('later')
  const b = await boardOf(root)
  expect([b.charlie.x, b.charlie.y]).toEqual([10, 20])
  await expect(frame(win, 'charlie')).toHaveCount(0)
  await showPage(win, 'later')
  await expect(frame(win, 'charlie')).toBeVisible()
  await expect(readFile(join(root, 'arrange', 'layout.json'))).rejects.toThrow()
  await app.close()
})

test('the style and components sync either way with the site', async () => {
  const { app, win, root } = await openBoard()
  // Style: none yet, so only matching from the site is offered.
  await win.getByTestId('sync-style').click()
  const menu = win.getByTestId('sync-menu')
  await expect(menu.getByRole('menuitem')).toHaveCount(1)
  await expect(menu).toContainText("Match my site's style")
  await win.keyboard.press('Escape')
  await win.keyboard.press('Escape')

  // Components: in step with the site, so Apply is offered but there's nothing to send.
  const comps = win.getByTestId('sync-components')
  await expect(comps).toContainText('Components · 1')
  await expect(comps.getByTestId('sync-count')).toHaveCount(0)
  await comps.click()
  await expect(menu.getByRole('menuitem', { name: /Update from my site/ })).toBeEnabled()
  await expect(menu.getByRole('menuitem', { name: /Apply to my site/ })).toBeDisabled()
  await win.keyboard.press('Escape')

  // A component changed on the board: counted, and Apply is ready.
  await writeFile(
    join(root, 'components', 'button.html'),
    '<!-- component name="Button" kind="primitive" defaults="label=Buy" -->\n<template variant="primary"><a class="btn round">{label}</a></template>\n'
  )
  await expect(comps.getByTestId('sync-count')).toHaveText('1', { timeout: 10_000 })
  await comps.click()
  const apply = menu.getByRole('menuitem', { name: /Apply to my site/ })
  await expect(apply).toBeEnabled()
  // Chosen with the keyboard: the menu may still be opening, which a click can miss.
  await apply.focus()
  await win.keyboard.press('Enter')
  // The request goes to the chat (sent, or waiting in the box), naming the component.
  await expect
    .poll(async () =>
      (
        (await win
          .getByTestId('chat-input')
          .inputValue()
          .catch(() => '')) + (await win.getByTestId('chat-message').allTextContents()).join(' ')
      ).includes('Apply my Design components to the site')
    )
    .toBe(true)
  await app.close()
})

test('the dock has every tool, and the zoom keys zoom the board, not the window', async () => {
  const { app, win } = await openBoard()
  for (const name of [
    /^Select/,
    /^Move around/,
    /^New frame/,
    'Images',
    'Components',
    /^Draw/,
    /^Pin a note/,
    'Tidy up this page',
    'Zoom out',
    'Fit everything',
    'Zoom in'
  ])
    await expect(dockButton(win, name)).toBeVisible()
  // The frame tool picks a size from its menu.
  await dockButton(win, /^New frame/).click()
  await win.getByRole('menuitem', { name: /Phone/ }).click()
  await expect(dockButton(win, /^New frame: Phone/)).toHaveAttribute('aria-pressed', 'true')
  await win.keyboard.press('Escape')
  const zoom = dockButton(win, 'Fit everything')
  const ratio = await win.evaluate(() => window.devicePixelRatio)
  await win.keyboard.press('ControlOrMeta+0')
  await expect(zoom).toHaveText('100%')
  await win.keyboard.press('ControlOrMeta+=')
  await expect(zoom).toHaveText('125%')
  await win.keyboard.press('ControlOrMeta+-')
  await expect(zoom).toHaveText('100%')
  await win.keyboard.press('Shift+1')
  await expect(zoom).not.toHaveText('100%')
  expect(await win.evaluate(() => window.devicePixelRatio)).toBe(ratio)
  await app.close()
})
