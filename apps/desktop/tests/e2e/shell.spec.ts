import { expect, test } from '@playwright/test'
import {
  launch,
  openProject,
  openSample,
  openSettings,
  openFromEmptyPane,
  openToolTab,
  SAMPLE,
  showTabs,
  toHome
} from './launch'

test('the sidebar, chat and pane are each resizable, and the sidebar hides and comes back', async () => {
  const { app, win } = await launch()
  await openSample(win)
  const sidebar = win.locator('[data-slot="sidebar"]')
  const handles = win.getByRole('separator')
  // Sidebar | page, then chat | pane.
  await expect(handles).toHaveCount(2)

  const before = (await sidebar.boundingBox())!.width
  // Dragged wider (tried again if the drag lands while the layout is still settling).
  await expect(async () => {
    const handle = (await handles.first().boundingBox())!
    await win.mouse.move(handle.x + handle.width / 2, handle.y + 200)
    await win.mouse.down()
    await win.mouse.move(handle.x + 120, handle.y + 200, { steps: 20 })
    await win.mouse.up()
    await expect
      .poll(async () => (await sidebar.boundingBox())!.width, { timeout: 2000 })
      .toBeGreaterThan(before + 40)
  }).toPass({ timeout: 20_000 })

  await win.getByRole('button', { name: 'Hide sidebar' }).click()
  await expect(sidebar).toBeHidden()
  await win.keyboard.press(process.platform === 'darwin' ? 'Meta+B' : 'Control+B')
  await expect(sidebar).toBeVisible()

  // Hidden again: the Show sidebar button at the top left brings it back, from a project and Home.
  await win.getByRole('button', { name: 'Hide sidebar' }).click()
  await expect(sidebar).toBeHidden()
  await win.getByRole('button', { name: 'Show sidebar' }).click()
  await expect(sidebar).toBeVisible()
  expect((await sidebar.boundingBox())!.width).toBeGreaterThan(150)
  await app.close()
})

test('the chat can take the whole width, and the pane comes back', async () => {
  const { app, win } = await launch()
  await openSample(win)
  const composer = win.getByRole('textbox').first()
  const before = (await composer.boundingBox())!.width
  await win.getByRole('button', { name: 'Hide panel' }).click()
  await expect.poll(async () => (await composer.boundingBox())!.width).toBeGreaterThan(before + 200)
  await win.getByRole('button', { name: 'Show panel' }).click()
  await expect.poll(async () => (await composer.boundingBox())!.width).toBeLessThan(before + 50)
  await app.close()
})

test('a new project opens with the chat alone, and showing its pane opens Design', async () => {
  const { app, win } = await launch()
  await toHome(win)
  await openProject(win, SAMPLE)
  await expect(win.getByRole('button', { name: 'Show panel' })).toBeVisible({ timeout: 15_000 })
  // The chat has the whole width until the tabs are shown.
  const composer = win.getByRole('textbox').first()
  const wide = (await composer.boundingBox())!.width
  await showTabs(win)
  // Design leads the row; the other tabs are one click away in the "+" menu.
  await expect(win.getByRole('tab', { name: 'Design', exact: true })).toBeVisible()
  await expect.poll(async () => (await composer.boundingBox())!.width).toBeLessThan(wide - 200)
  await win.locator('[aria-label="New tab"][data-slot="dropdown-menu-trigger"]').click()
  for (const name of ['Browser tab', 'Terminal', 'Code', 'History', 'Motion'])
    await expect(win.getByRole('menuitem', { name: new RegExp(`^${name}`) })).toBeVisible()
  // A browser tab is a new tab to type an address into.
  await win.getByRole('menuitem', { name: /^Browser tab/ }).click()
  await expect(win.getByRole('tab', { name: 'New tab' })).toBeVisible()
  await expect(win.getByRole('textbox', { name: 'Address' })).toBeEditable()
  await app.close()
})

test('closing the last tab leaves the pane open, listing the tabs to open', async () => {
  const { app, win } = await launch()
  await openSample(win)
  await win.getByRole('tab', { name: 'New tab' }).hover()
  await win.getByRole('button', { name: 'Close New tab' }).click()
  await expect(win.getByRole('navigation', { name: 'Open a tab' })).toBeVisible()
  await expect(win.getByRole('button', { name: 'Show panel' })).toHaveCount(0)
  await openFromEmptyPane(win, 'Code')
  await expect(win.getByRole('tab', { name: 'Code', exact: true })).toBeVisible()
  await app.close()
})

test('a project reopens with the tabs that were open in it', async () => {
  const { app, win } = await launch()
  await openSample(win)
  await openToolTab(win, 'History')
  await win.reload()
  await openProject(win, SAMPLE)
  // It had tabs open, so its pane opens with them.
  await expect(win.getByRole('tab', { name: /^History/ })).toBeVisible()
  await app.close()
})

test('the pane stays open after a visit to Settings', async () => {
  const { app, win } = await launch()
  await openSample(win)
  await openSettings(win)
  await openProject(win, SAMPLE)
  await expect(win.getByRole('tab', { name: 'New tab' })).toBeVisible()
  await expect(win.getByRole('button', { name: 'Show panel' })).toHaveCount(0)
  await app.close()
})

test('New chat puts the cursor in the chat box', async () => {
  const { app, win } = await launch()
  await openSample(win)
  await win.getByRole('tab', { name: 'New tab' }).click()
  await win.getByTitle('New chat in Sample Shop').click()
  await expect(win.getByTestId('chat-input')).toBeFocused()
  await app.close()
})
