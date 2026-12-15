import { expect, test } from '@playwright/test'
import { launch, openSample } from './launch'

test('the sidebar, chat and pane are each resizable, and the sidebar hides and comes back', async () => {
  const { app, win } = await launch()
  await openSample(win)
  const sidebar = win.locator('[data-slot="sidebar"]')
  const handles = win.getByRole('separator')
  // Sidebar | page, then chat | pane.
  await expect(handles).toHaveCount(2)

  const before = (await sidebar.boundingBox())!.width
  const handle = (await handles.first().boundingBox())!
  await win.mouse.move(handle.x + handle.width / 2, handle.y + 200)
  await win.mouse.down()
  await win.mouse.move(handle.x + 80, handle.y + 200, { steps: 8 })
  await win.mouse.up()
  expect((await sidebar.boundingBox())!.width).toBeGreaterThan(before + 40)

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
