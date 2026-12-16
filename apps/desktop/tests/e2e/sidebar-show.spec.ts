import { expect, test } from '@playwright/test'
import { launch, toHome } from './launch'

test('the Show sidebar button brings it back after dragging it shut, and after a restart', async () => {
  const { app, win } = await launch()
  await toHome(win)
  const sidebar = win.locator('[data-slot="sidebar"]')
  await expect(sidebar).toBeVisible()

  // Dragged shut (tried again if the drag lands while the layout is still settling).
  await expect(async () => {
    const handle = (await win.getByRole('separator').first().boundingBox())!
    await win.mouse.move(handle.x + handle.width / 2, handle.y + 300)
    await win.mouse.down()
    await win.mouse.move(2, handle.y + 300, { steps: 20 })
    await win.mouse.up()
    await expect(sidebar).toBeHidden({ timeout: 2000 })
  }).toPass({ timeout: 20_000 })
  await win.getByRole('button', { name: 'Show sidebar' }).click()
  await expect(sidebar).toBeVisible()

  // Hidden, then the window reloads (a restart keeps it hidden): the button still works.
  await win.getByRole('button', { name: 'Hide sidebar' }).click()
  await expect(sidebar).toBeHidden()
  await win.reload()
  await expect(win.getByRole('button', { name: 'Show sidebar' })).toBeVisible({ timeout: 20_000 })
  await win.getByRole('button', { name: 'Show sidebar' }).click()
  await expect(sidebar).toBeVisible()
  expect((await sidebar.boundingBox())!.width).toBeGreaterThan(150)
  await app.close()
})
